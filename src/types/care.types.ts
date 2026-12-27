export type FollowUpCategory = "checkup" | "labs" | "medication" | "referral";
export type FollowUpStatus = "open" | "done";

export interface FollowUp {
  id: number;
  patient_id: number;
  patient_name: string;
  consultation_id: number | null;
  title: string;
  category: FollowUpCategory;
  due_date: string;
  status: FollowUpStatus;
  is_overdue: boolean;
}

export interface NewFollowUp {
  patient_id: number;
  consultation_id?: number;
  title: string;
  category: FollowUpCategory;
  due_date: string;
}

export type AppointmentStatus = "scheduled" | "completed" | "cancelled";

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  starts_at: Date;
  duration_min: number;
  reason: string;
  status: AppointmentStatus;
}

export interface NewAppointment {
  patient_id: number;
  starts_at: Date;
  duration_min: number;
  reason: string;
}
