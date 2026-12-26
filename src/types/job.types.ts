export type AiJobName = "summary" | "index";

export interface AiJobData {
  consultationId: number;
  doctorId: number;
}

export interface JobStatus {
  status: "pending" | "completed" | "failed";
  error?: string;
}
