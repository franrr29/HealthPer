import { MEMORY_SYSTEM_PROMPT, buildMemoryPrompt } from "./memory.prompt";
import * as memoryRepository from "./memory.repository";
import * as patientRepository from "../patient/patient.repository";
import { ConflictError } from "../../errors";
import { patientMemorySchema, PatientMemory, SignApproval } from "../../schemas/schema.patientMemory";
import { ConsultationSummary } from "../../schemas/schema.llmAnswer";
import { parseJsonArray } from "../../utils/json";
import { getLLMProvider } from "./llm.factory";
import { createHash } from "crypto";
import type { PoolConnection } from "mysql2/promise";
import { DATA_RULE } from "./prompt.service";
import type { LLMProvider } from "../../types/llm.types";
import type { PatientMemoryRow, UpsertPatientMemoryDTO } from "../../types/patientMemory.types";

function toPatientMemory(row: PatientMemoryRow): PatientMemory {
    return {
        chronic_diseases: parseJsonArray(row.chronic_diseases) ?? [],
        allergies: parseJsonArray(row.allergies) ?? [],
        medications: parseJsonArray(row.medications) ?? [],
        recurrent_symptoms: parseJsonArray(row.recurrent_symptoms) ?? [],
        master_summary: row.master_summary ?? ""
    };
}

function toUpsertDTO(memory: PatientMemory): UpsertPatientMemoryDTO {
    return {
        chronic_diseases: JSON.stringify(memory.chronic_diseases),
        allergies: JSON.stringify(memory.allergies),
        medications: JSON.stringify(memory.medications),
        recurrent_symptoms: JSON.stringify(memory.recurrent_symptoms),
        master_summary: memory.master_summary
    };
}

const normalizeTerm = (term: string): string =>
    term.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

// allergies are cumulative: the llm can add one but must never be able to drop one
export function mergeAllergies(current: string[], proposed: string[]): string[] {
    const byTerm = new Map<string, string>();

    for (const allergy of [...current, ...proposed]) {
        const term = normalizeTerm(allergy);

        if (term && !byTerm.has(term)) {
            byTerm.set(term, allergy);
        }
    }

    return [...byTerm.values()];
}

export interface PatientMemoryUpdate {
    memory: PatientMemory;
    base: PatientMemory | null;
}

async function getCurrentMemory(patient_id: number, connection?: PoolConnection): Promise<PatientMemory | null> {
    const row = await memoryRepository.getByPatientId(patient_id, connection);

    return row ? toPatientMemory(row) : null;
}

// ties an approval to the memory and summary it was computed from
function memoryVersion(memory: PatientMemory | null, summary: ConsultationSummary): string {
    return createHash("sha256").update(JSON.stringify([memory, summary])).digest("hex");
}

export interface MemoryChange {
    field: "chronic_diseases" | "allergies" | "medications";
    added: string[];
    removed: string[];
}

export function diffMemory(current: PatientMemory | null, next: PatientMemory): MemoryChange[] {
    return (["allergies", "medications", "chronic_diseases"] as const).map((field) => {
        const before = current?.[field] ?? [];
        const beforeTerms = new Set(before.map(normalizeTerm));
        const nextTerms = new Set(next[field].map(normalizeTerm));

        return {
            field,
            added: next[field].filter((item) => !beforeTerms.has(normalizeTerm(item))),
            removed: before.filter((item) => !nextTerms.has(normalizeTerm(item))),
        };
    }).filter((change) => change.added.length > 0 || change.removed.length > 0);
}

export async function previewMemoryUpdate(patient_id: number, summary: ConsultationSummary) {
    const { memory, base } = await buildUpdatedPatientMemory(patient_id, summary);

    return { memory, version: memoryVersion(base, summary), changes: diffMemory(base, memory) };
}

// saves exactly what the doctor saw, without asking the model again
export async function approveMemoryUpdate(
    patient_id: number,
    summary: ConsultationSummary,
    approval: SignApproval
): Promise<PatientMemoryUpdate> {
    const base = await getCurrentMemory(patient_id);

    if (memoryVersion(base, summary) !== approval.version) {
        throw new ConflictError("The summary or the patient memory changed, please review the changes again");
    }

    const allergies = mergeAllergies(base?.allergies ?? [], approval.memory.allergies);

    return { memory: { ...approval.memory, allergies }, base };
}

// calls the llm, so callers should run it outside any open transaction
export async function buildUpdatedPatientMemory(
    patient_id: number,
    new_summary: ConsultationSummary
): Promise<PatientMemoryUpdate> {

    const currentMemory = await getCurrentMemory(patient_id);
    const memory = await mergeMemory(currentMemory, new_summary);

    return { memory, base: currentMemory };
}

export async function mergeMemory(
    currentMemory: PatientMemory | null,
    new_summary: ConsultationSummary,
    provider: LLMProvider = getLLMProvider()
): Promise<PatientMemory> {

    const userPrompt = buildMemoryPrompt(currentMemory, new_summary);

    const updated = await provider.generateJSON(userPrompt, `${MEMORY_SYSTEM_PROMPT}\n${DATA_RULE}`, patientMemorySchema);

    return { ...updated, allergies: mergeAllergies(currentMemory?.allergies ?? [], updated.allergies) };
}

export async function savePatientMemory(
    patient_id: number,
    { memory, base }: PatientMemoryUpdate,
    connection: PoolConnection
): Promise<void> {

    // the lock serializes signatures of the same patient, even before a memory row exists
    await patientRepository.lockById(patient_id, connection);

    const current = await getCurrentMemory(patient_id, connection);

    if (JSON.stringify(current) !== JSON.stringify(base)) {
        throw new ConflictError("Patient memory changed while signing, please sign again");
    }

    const memoryData = toUpsertDTO(memory);

    if (current) {
        await memoryRepository.update(patient_id, memoryData, connection);
    } else {
        await memoryRepository.create(patient_id, memoryData, connection);
    }
}
