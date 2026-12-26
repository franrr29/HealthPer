import { MEMORY_SYSTEM_PROMPT, buildMemoryPrompt } from "./memory.prompt";
import * as memoryRepository from "./memory.repository";
import * as patientRepository from "../patient/patient.repository";
import { ConflictError } from "../../errors";
import { patientMemorySchema, PatientMemory } from "../../schemas/schema.patientMemory";
import { ConsultationSummary } from "../../schemas/schema.llmAnswer";
import { parseJsonArray } from "../../utils/json";
import { getLLMProvider } from "./llm.factory";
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
