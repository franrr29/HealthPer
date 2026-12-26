
export interface DoctorStats {
  totalConsultations: number;
  pendingDrafts: number;
  recentConsultations: {
    id: number;
    status: string;
    created_at: string;
    patient_id: number;
    patient_name: string;
  }[];
}


export interface TopConditions {
  topChronicDiseases: { condition: string; patientCount: number }[];
  topAllergies: { allergy: string; patientCount: number }[];
}

export interface DoctorHeaderProps {
  doctorData?: {
    name?: string;
    specialty?: string;
    license?: string;
    facility?: string;
  };
  pendingCount?: number;
}

export interface DoctorProfile {
  id: number;
  name: string;
  email: string;
  specialty?: string;
  license?: string;
  facility?: string;
  created_at?: string;
}

export interface DoctorInsights {
  totalPatients: number;
  monthlyConsultations: number[];
  avgHoursToSign: number | null;
  editedSummaryRate: number | null;
}

export interface RecentActivity {
  consultation_id: number;
  patient_id: number;
  patient_name: string;
  status: string;
  timestamp: string;
}

export interface AiUsage {
  days: number;
  operations: {
    operation: string;
    calls: number;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
    avgLatencyMs: number;
    fallbackCalls: number;
    failedCalls: number;
    suspiciousCalls: number;
  }[];
}
