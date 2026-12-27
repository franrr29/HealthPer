import api from "./api";
import type { Appointment, EvalReport, FollowUp, FollowUpCategory, FollowUpStatus, VisitBrief } from "@/types/care";

export async function getFollowUps(status: FollowUpStatus): Promise<FollowUp[]> {
  const response = await api.get("/follow-ups", { params: { status } });
  return response.data.data;
}

export async function createFollowUp(followUp: {
  patient_id: number;
  title: string;
  category: FollowUpCategory;
  due_date: string;
}): Promise<void> {
  await api.post("/follow-ups", followUp);
}

export async function setFollowUpStatus(id: number, status: FollowUpStatus): Promise<void> {
  await api.patch(`/follow-ups/${id}`, { status });
}

export async function getAppointments(from: Date, to: Date): Promise<Appointment[]> {
  const response = await api.get("/appointments", { params: { from: from.toISOString(), to: to.toISOString() } });
  return response.data.data;
}

export async function createAppointment(appointment: {
  patient_id: number;
  starts_at: string;
  duration_min: number;
  reason: string;
}): Promise<void> {
  await api.post("/appointments", appointment);
}

export async function setAppointmentStatus(id: number, status: Appointment["status"]): Promise<void> {
  await api.patch(`/appointments/${id}`, { status });
}

export async function getVisitBrief(id: number): Promise<VisitBrief> {
  const response = await api.post(`/appointments/${id}/brief`);
  return response.data.data;
}

export async function getEvalReport(): Promise<EvalReport | null> {
  const response = await api.get("/doctor/evals");
  return response.data.data;
}
