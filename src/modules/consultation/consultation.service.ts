import { generateConsultationSummary } from "../ai/llm.service";
import { ConflictError, NotFoundError, ValidationError } from "../../errors";
import { approveMemoryUpdate, buildUpdatedPatientMemory, previewMemoryUpdate, savePatientMemory } from "../ai/memory.service";
import { buildConsultationIndex, replaceConsultationIndex, saveConsultationIndex } from "../ai/indexing.service";
import { transcribeAudio } from "../ai/whisper.service";
import { trackAi } from "../ai/aiContext";
import { enqueue, isQueueEnabled } from "../jobs/queue";
import { consultationSummarySchema, ConsultationSummary } from "../../schemas/schema.llmAnswer";
import type { SignApproval } from "../../schemas/schema.patientMemory";
import * as patientRepository from "../patient/patient.repository";
import { createFromSignedPlan } from "../followUp/followUp.service";
import { logger } from "../../config/logger";
import * as consultationRepository from "./consultation.repository";
import { toPage, Page } from "../../utils/pagination";
import type { ConsultationListQuery } from "../../schemas/schema.pagination";
import type {
  Consultation,
  ConsultationForEmail,
  ConsultationJson,
  ConsultationListItem,
  SignConsultationOutcome,
  UpdateConsultationDTO,
} from "../../types/consultation.types";

function toConsultationSummary(value: NonNullable<ConsultationJson>): ConsultationSummary {
  try {
    return consultationSummarySchema.parse(typeof value === "string" ? JSON.parse(value) : value);
  } catch {
    throw new ValidationError("Consultation summary has an invalid structure");
  }
}

async function ensureNotSigned(
  consultation_id: number,
  doctor_id: number,
  message: string
): Promise<void> {
  const status = await consultationRepository.getStatusById(consultation_id, doctor_id);

  if (!status) {
    throw new NotFoundError("Consultation not found");
  }

  if (status === "signed") {
    throw new ConflictError(message);
  }
}

export async function createConsultation(
  patient_id: number,
  doctor_id: number,
  transcript?: string
): Promise<{ id: number } | null> {
  // validate ownership before creating anything
  const patient = await patientRepository.getByIdAndDoctorId(patient_id, doctor_id);

  if (!patient) {
    return null;
  }

  // opening a consultation and leaving without recording must not pile up empty drafts
  const emptyDraftId = transcript
    ? null
    : await consultationRepository.findEmptyDraftId(patient_id, doctor_id);

  const id = emptyDraftId ?? (await consultationRepository.create({ patient_id, transcript }, doctor_id));

  return { id };
}

export async function getConsultationByIdService(
  consultation_id: number,
  doctor_id: number
): Promise<Consultation | null> {
  return consultationRepository.getByIdAndDoctorId(consultation_id, doctor_id);
}

export async function listConsultations(
  doctor_id: number,
  query: ConsultationListQuery
): Promise<Page<ConsultationListItem>> {
  const rows = await consultationRepository.list(doctor_id, query);

  return toPage(rows, query.limit);
}

export async function listPatientConsultations(
  patient_id: number,
  doctor_id: number,
  query: ConsultationListQuery
): Promise<Page<ConsultationListItem>> {
  if (!(await patientRepository.getByIdAndDoctorId(patient_id, doctor_id))) {
    throw new NotFoundError("Patient not found");
  }

  const rows = await consultationRepository.list(doctor_id, query, patient_id);

  return toPage(rows, query.limit);
}

export async function patchFields(
  consultation_id: number,
  doctor_id: number,
  fields: UpdateConsultationDTO
): Promise<{ updated: true } | null> {
  await ensureNotSigned(consultation_id, doctor_id, "Cannot modify a signed consultation");

  const isUpdated = await consultationRepository.updateFields(consultation_id, doctor_id, fields);

  if (!isUpdated) {
    return null;
  }

  return { updated: true };
}

export async function appendTranscript(
  consultation_id: number,
  doctor_id: number,
  newText: string
): Promise<boolean> {
  return consultationRepository.appendTranscript(consultation_id, doctor_id, newText);
}

export async function transcribeConsultationAudio(
  consultation_id: number,
  doctor_id: number,
  audioBuffer: Buffer,
  mimetype?: string
): Promise<string> {
  // checked before calling whisper so a signed or foreign consultation never spends quota
  await ensureNotSigned(consultation_id, doctor_id, "Cannot transcribe into a signed consultation");

  const transcription = await trackAi("transcription", doctor_id, () => transcribeAudio(audioBuffer, mimetype));

  if (transcription) {
    await appendTranscript(consultation_id, doctor_id, transcription);
  }

  return transcription;
}

export async function summarizeConsultation(
  consultation_id: number,
  doctor_id: number
): Promise<ConsultationSummary> {
  await ensureNotSigned(consultation_id, doctor_id, "Cannot re-summarize a signed consultation");

  const consultation = await getConsultationByIdService(consultation_id, doctor_id);

  if (!consultation) {
    throw new NotFoundError("Consultation not found");
  }

  if (!consultation.transcript) {
    throw new ValidationError("Transcript is required for summarization");
  }

  const { patient_id, transcript } = consultation;
  const summary = await trackAi("summary", doctor_id, () => generateConsultationSummary(patient_id, transcript));

  const isSaved = await consultationRepository.updateAiSummary(
    consultation_id,
    doctor_id,
    JSON.stringify(summary)
  );

  if (!isSaved) {
    throw new ConflictError("Cannot re-summarize a signed consultation");
  }

  return summary;
}

// queued when redis is available, otherwise the doctor waits for the answer as before
export async function requestSummary(
  consultation_id: number,
  doctor_id: number
): Promise<{ jobId: string } | { summary: ConsultationSummary }> {
  if (isQueueEnabled()) {
    // fail now what would fail in the worker, so the doctor sees why
    await ensureNotSigned(consultation_id, doctor_id, "Cannot re-summarize a signed consultation");

    const consultation = await getConsultationByIdService(consultation_id, doctor_id);

    if (!consultation?.transcript) {
      throw new ValidationError("Transcript is required for summarization");
    }

    const jobId = await enqueue("summary", { consultationId: consultation_id, doctorId: doctor_id });

    if (jobId) return { jobId };
  }

  return { summary: await summarizeConsultation(consultation_id, doctor_id) };
}

export async function indexSignedConsultation(consultation_id: number, doctor_id: number): Promise<void> {
  const consultation = await consultationRepository.getForSigning(consultation_id, doctor_id);

  if (!consultation) {
    throw new NotFoundError("Consultation not found");
  }

  const index = await trackAi("indexing", doctor_id, () => buildConsultationIndex(consultation.transcript ?? ""));

  if (index) {
    await replaceConsultationIndex(consultation.patient_id, consultation_id, index);
  }
}

export async function editConsultationSummary(
  consultation_id: number,
  doctor_id: number,
  edited_summary: string
): Promise<{ consultation_id: number; edited_summary: string }> {
  await ensureNotSigned(consultation_id, doctor_id, "Cannot edit a signed consultation summary");

  const isSaved = await consultationRepository.updateEditedSummary(consultation_id, doctor_id, edited_summary);

  if (!isSaved) {
    throw new ConflictError("Cannot edit a signed consultation summary");
  }

  return { consultation_id, edited_summary };
}

async function getSignableConsultation(consultation_id: number, doctor_id: number) {
  await ensureNotSigned(consultation_id, doctor_id, "Consultation is already signed");

  const consultation = await consultationRepository.getForSigning(consultation_id, doctor_id);

  if (!consultation) {
    throw new NotFoundError("Consultation not found");
  }

  // the doctor's correction wins over the ai draft
  const summaryToUse = consultation.edited_summary ?? consultation.ai_summary;

  if (!summaryToUse) {
    throw new ValidationError("AI summary is required to sign the consultation");
  }

  return { ...consultation, summary: toConsultationSummary(summaryToUse) };
}

export async function previewSignature(consultation_id: number, doctor_id: number) {
  const { patient_id, summary } = await getSignableConsultation(consultation_id, doctor_id);

  return trackAi("memory", doctor_id, () => previewMemoryUpdate(patient_id, summary));
}

export async function signConsultationService(
  consultation_id: number,
  doctor_id: number,
  approval?: SignApproval
): Promise<SignConsultationOutcome> {
  const consultation = await getSignableConsultation(consultation_id, doctor_id);
  const { patient_id, summary } = consultation;

  // the slow external calls run first so no db connection or row lock is held while waiting on them;
  // if any of them fails nothing has been written and the consultation stays unsigned
  const memoryUpdate = approval
    ? await approveMemoryUpdate(patient_id, summary, approval)
    : await trackAi("memory", doctor_id, () => buildUpdatedPatientMemory(patient_id, summary));
  // with a queue the index is built after signing and retried if it fails
  const consultationIndex = isQueueEnabled()
    ? null
    : await trackAi("indexing", doctor_id, () => buildConsultationIndex(consultation.transcript ?? ""));

  const signedConsultation = await consultationRepository.signWithTransaction(
    consultation_id,
    doctor_id,
    async (connection) => {
      await savePatientMemory(consultation.patient_id, memoryUpdate, connection);

      if (consultationIndex) {
        await saveConsultationIndex(consultation.patient_id, consultation_id, consultationIndex, connection);
      }
    }
  );

  // nothing was updated, so another request signed it between the check and the write
  if (!signedConsultation) {
    throw new ConflictError("Consultation is already signed");
  }

  try {
    await createFromSignedPlan(doctor_id, patient_id, consultation_id, summary.follow_up);
  } catch (error) {
    // swallowed on purpose: the note is already signed, a missing task must not report a failure
    logger.warn({ reason: (error as Error).message }, "follow up not created");
  }

  if (isQueueEnabled() && !(await enqueue("index", { consultationId: consultation_id, doctorId: doctor_id }))) {
    await indexSignedConsultation(consultation_id, doctor_id);
  }

  return {
    message: "Consultation signed successfully",
    consultation_id,
    status: "signed",
    signed_at: signedConsultation.signed_at,
  };
}

export async function getConsultationForEmail(
  consultation_id: number,
  doctor_id: number
): Promise<ConsultationForEmail | null> {
  return consultationRepository.getForEmail(consultation_id, doctor_id);
}
