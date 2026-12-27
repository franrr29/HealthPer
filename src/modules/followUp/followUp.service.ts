import { NotFoundError } from "../../errors";
import * as patientRepository from "../patient/patient.repository";
import * as followUpRepository from "./followUp.repository";
import { daysUntilDue, guessCategory, needsFollowUp } from "./followUp.parser";
import type { FollowUp, FollowUpStatus, NewFollowUp } from "../../types/care.types";

export function listFollowUps(doctorId: number, status: FollowUpStatus): Promise<FollowUp[]> {
  return followUpRepository.list(doctorId, status);
}

export async function createFollowUp(doctorId: number, followUp: NewFollowUp): Promise<{ id: number }> {
  if (!(await patientRepository.getByIdAndDoctorId(followUp.patient_id, doctorId))) {
    throw new NotFoundError("Patient not found");
  }

  return { id: await followUpRepository.create(doctorId, followUp) };
}

export async function setFollowUpStatus(id: number, doctorId: number, status: FollowUpStatus): Promise<void> {
  if (!(await followUpRepository.updateStatus(id, doctorId, status))) {
    throw new NotFoundError("Follow-up not found");
  }
}

// the plan the doctor signed becomes a task, so it is not lost inside the note
export async function createFromSignedPlan(
  doctorId: number,
  patientId: number,
  consultationId: number,
  plan: string | null
): Promise<void> {
  if (!plan || !needsFollowUp(plan)) return;

  const due = new Date(Date.now() + daysUntilDue(plan) * 86_400_000);

  await followUpRepository.create(doctorId, {
    patient_id: patientId,
    consultation_id: consultationId,
    title: plan.slice(0, 500),
    category: guessCategory(plan),
    due_date: due.toISOString().slice(0, 10),
  });
}
