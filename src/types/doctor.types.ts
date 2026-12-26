import type { ConsultationStatus } from "./consultation.types";

export type DoctorRole = "doctor" | "admin";

export interface Doctor {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  specialty: string | null;
  role: DoctorRole;
  created_at: Date;
}

export type DoctorPublicProfile = Omit<Doctor, "password_hash">;

export interface RecentConsultation {
  id: number;
  status: ConsultationStatus;
  created_at: Date;
  patient_id: number;
  patient_name: string;
}

export interface DoctorStats {
  totalConsultations: number;
  pendingDrafts: number;
  recentConsultations: RecentConsultation[];
}

export interface DoctorInsights {
  totalPatients: number;
  // oldest month first, the last entry is the current one
  monthlyConsultations: number[];
  avgHoursToSign: number | null;
  editedSummaryRate: number | null;
}

export interface RecentActivity {
  consultation_id: number;
  patient_id: number;
  patient_name: string;
  status: ConsultationStatus;
  timestamp: Date;
}

export interface PatientConditionsRaw {
  chronic_diseases: string | string[] | null;
  allergies: string | string[] | null;
}

export interface PatientConditions {
  chronic_diseases: string[] | null;
  allergies: string[] | null;
}

export interface TopCondition {
  condition: string;
  patientCount: number;
}

export interface TopAllergy {
  allergy: string;
  patientCount: number;
}

export interface TopConditions {
  topChronicDiseases: TopCondition[];
  topAllergies: TopAllergy[];
}

export type AuthenticatedDoctor = Pick<Doctor, "id" | "email" | "name" | "role">;
