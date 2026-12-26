import { ExternalServiceError, NotFoundError } from "../../errors";
import { logger } from "../../config/logger";
import { getToolChatProvider } from "../ai/llm.factory";
import { runToolLoop } from "../ai/tools/toolLoop";
import { TOOL_DEFINITIONS, runTool } from "../ai/tools/patientTools";
import { retrieveRelevantChunks } from "../ai/rag.service";
import { ASK_SYSTEM_PROMPT, ASK_WITH_TOOLS_SYSTEM_PROMPT, asData, buildAskPrompt } from "../ai/prompt.service";
import { generateTextAnswer } from "../ai/llm.service";
import { trackAi } from "../ai/aiContext";
import * as patientRepository from "./patient.repository";
import { toPage, Page } from "../../utils/pagination";
import { FOLLOW_UP_AFTER_DAYS, FOLLOW_UP_LIMIT } from "../../config/pagination.config";
import type { PatientListQuery } from "../../schemas/schema.pagination";
import type {
  CreatePatientDTO,
  ParsedPatientMemory,
  Patient,
  PatientFollowUp,
  UpdatePatientDTO,
} from "../../types/patient.types";

export async function getPatients(doctor_id: number, query: PatientListQuery): Promise<Page<Patient>> {
  const rows = await patientRepository.getAll(doctor_id, query);

  return toPage(rows, query.limit);
}

export async function getPatientByID(doctor_id: number, patientID: number): Promise<Patient> {
  const patient = await patientRepository.getByIdAndDoctorId(patientID, doctor_id);

  if (!patient) {
    throw new NotFoundError("Patient not found");
  }

  return patient;
}

export async function createPatient(patientData: CreatePatientDTO, doctor_id: number): Promise<Patient> {
  const id = await patientRepository.create(patientData, doctor_id);

  return getPatientByID(doctor_id, id);
}

export async function updatePatient(
  id: string,
  doctor_id: number,
  dataValidated: UpdatePatientDTO
): Promise<boolean> {
  const patientId = Number(id);

  // a non numeric id can't match any row, same outcome as before the repository took numbers
  if (Number.isNaN(patientId)) {
    return false;
  }

  return patientRepository.update(patientId, doctor_id, dataValidated);
}

export async function deletePatient(id: string, doctor_id: number): Promise<boolean> {
  const patientId = Number(id);

  if (Number.isNaN(patientId)) {
    return false;
  }

  return patientRepository.remove(patientId, doctor_id);
}

export async function getPatientMemoryService(
  patient_id: number,
  doctor_id: number
): Promise<ParsedPatientMemory | null> {
  return patientRepository.getMemoryByPatientIdAndDoctorId(patient_id, doctor_id);
}

export async function askPatientMemoryService(
  patient_id: number,
  doctor_id: number,
  question: string
): Promise<string> {
  // validate ownership before touching the patient's chunks
  await getPatientByID(doctor_id, patient_id);

  return trackAi("chat", doctor_id, async () => {
    try {
      return await runToolLoop({
        provider: getToolChatProvider(),
        messages: [
          { role: "system", content: ASK_WITH_TOOLS_SYSTEM_PROMPT },
          { role: "user", content: asData("physician_question", question) },
        ],
        tools: TOOL_DEFINITIONS,
        execute: (name, args) => runTool({ doctorId: doctor_id, patientId: patient_id }, name, args),
      });
    } catch (error) {
      if (!(error instanceof ExternalServiceError)) {
        throw error;
      }

      logger.warn({ provider: error.provider }, "tool chat failed, answering with plain retrieval");

      return answerFromRetrieval(patient_id, question);
    }
  });
}

async function answerFromRetrieval(patient_id: number, question: string): Promise<string> {
  const retrievedChunks = await retrieveRelevantChunks(patient_id, question, 5);

  if (retrievedChunks.length === 0) {
    return "There isn't enough information in this patient's history yet to answer that question.";
  }

  return generateTextAnswer(buildAskPrompt(question, retrievedChunks), ASK_SYSTEM_PROMPT);
}

export async function getPatientsNeedingFollowUp(doctor_id: number): Promise<PatientFollowUp[]> {
  return patientRepository.getFollowUps(doctor_id, FOLLOW_UP_AFTER_DAYS, FOLLOW_UP_LIMIT);
}
