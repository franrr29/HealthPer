import { BRIEF_PAST_VISITS } from "../../config/care.config";
import { NotFoundError, ValidationError } from "../../errors";
import { visitBriefSchema, VisitBrief } from "../../schemas/schema.care";
import { trackAi } from "../ai/aiContext";
import { getLLMProvider } from "../ai/llm.factory";
import { BRIEF_SYSTEM_PROMPT, buildBriefPrompt, formatPatientMemoryForPrompt } from "../ai/prompt.service";
import { getPatientMemoryService } from "../patient/patient.service";
import * as patientRepository from "../patient/patient.repository";
import * as appointmentRepository from "./appointment.repository";
import type { Appointment, AppointmentStatus, NewAppointment } from "../../types/care.types";

export function listAppointments(doctorId: number, from: Date, to: Date): Promise<Appointment[]> {
  return appointmentRepository.listBetween(doctorId, from, to);
}

export async function createAppointment(doctorId: number, appointment: NewAppointment): Promise<{ id: number }> {
  if (!(await patientRepository.getByIdAndDoctorId(appointment.patient_id, doctorId))) {
    throw new NotFoundError("Patient not found");
  }

  return { id: await appointmentRepository.create(doctorId, appointment) };
}

export async function setAppointmentStatus(id: number, doctorId: number, status: AppointmentStatus): Promise<void> {
  if (!(await appointmentRepository.updateStatus(id, doctorId, status))) {
    throw new NotFoundError("Appointment not found");
  }
}

export async function buildVisitBrief(id: number, doctorId: number): Promise<VisitBrief> {
  const appointment = await appointmentRepository.getById(id, doctorId);

  if (!appointment) {
    throw new NotFoundError("Appointment not found");
  }

  const [memory, notes] = await Promise.all([
    getPatientMemoryService(appointment.patient_id, doctorId),
    appointmentRepository.getSignedNotes(appointment.patient_id, doctorId, BRIEF_PAST_VISITS),
  ]);

  // without history the model could only invent one
  if (notes.length === 0) {
    throw new ValidationError("This patient has no signed visits to summarize yet");
  }

  const history = notes
    .map(({ created_at, note }) => `${created_at.toISOString().slice(0, 10)}: ${typeof note === "string" ? note : JSON.stringify(note)}`)
    .join("\n");
  const prompt = buildBriefPrompt(appointment.reason, formatPatientMemoryForPrompt(memory), history);

  return trackAi("brief", doctorId, () => getLLMProvider().generateJSON(prompt, BRIEF_SYSTEM_PROMPT, visitBriefSchema));
}
