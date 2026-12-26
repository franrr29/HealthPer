import { NotFoundError } from "../../errors";
import { getQueue, isQueueEnabled } from "./queue";
import type { JobStatus } from "../../types/job.types";

export async function getJobStatus(jobId: string, consultationId: number, doctorId: number): Promise<JobStatus> {
  const job = isQueueEnabled() ? await getQueue().getJob(jobId) : undefined;

  // another doctor's job looks the same as a missing one
  if (!job || job.data.doctorId !== doctorId || job.data.consultationId !== consultationId) {
    throw new NotFoundError("Job not found");
  }

  const state = await job.getState();

  if (state === "completed") return { status: "completed" };
  if (state === "failed") return { status: "failed", error: job.failedReason };

  return { status: "pending" };
}
