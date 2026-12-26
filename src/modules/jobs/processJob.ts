import { UnrecoverableError } from "bullmq";
import { AppError } from "../../errors";
import { indexSignedConsultation, summarizeConsultation } from "../consultation/consultation.service";
import type { AiJobData, AiJobName } from "../../types/job.types";

const PROCESSORS: Record<AiJobName, (data: AiJobData) => Promise<unknown>> = {
  summary: ({ consultationId, doctorId }) => summarizeConsultation(consultationId, doctorId),
  index: ({ consultationId, doctorId }) => indexSignedConsultation(consultationId, doctorId),
};

export async function processJob(name: AiJobName, data: AiJobData): Promise<void> {
  try {
    await PROCESSORS[name](data);
  } catch (error) {
    // a signed or missing consultation will not fix itself by retrying
    if (error instanceof AppError && error.statusCode < 500) {
      throw new UnrecoverableError(error.message);
    }

    // only our own messages are safe to show to the browser
    throw new Error(error instanceof AppError ? error.message : "The job could not be completed");
  }
}
