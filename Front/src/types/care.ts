export type FollowUpCategory = "checkup" | "labs" | "medication" | "referral";
export type FollowUpStatus = "open" | "done";

export interface FollowUp {
  id: number;
  patient_id: number;
  patient_name: string;
  title: string;
  category: FollowUpCategory;
  due_date: string;
  status: FollowUpStatus;
  is_overdue: boolean;
}

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  starts_at: string;
  duration_min: number;
  reason: string;
  status: "scheduled" | "completed" | "cancelled";
}

export interface VisitBrief {
  overview: string;
  pending: string[];
  ask: string[];
}

export interface EvalReport {
  ranAt: string;
  model: string;
  judge: string;
  cases: { id: string; feature: string; passed: boolean; faithfulness: number | null; clarity: number | null }[];
}
