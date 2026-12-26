import { Worker } from "bullmq";
import { createRedisConnection } from "../../config/redis";
import { logger } from "../../config/logger";
import { AI_QUEUE_NAME, WORKER_OPTIONS } from "../../config/queue.config";
import { processJob } from "./processJob";
import type { AiJobData, AiJobName } from "../../types/job.types";

export function startWorker(): Worker<AiJobData, void, AiJobName> {
  const worker = new Worker<AiJobData, void, AiJobName>(AI_QUEUE_NAME, (job) => processJob(job.name, job.data), {
    ...WORKER_OPTIONS,
    // a worker waits on blocking commands, so it must not give up on a request
    connection: createRedisConnection({ maxRetriesPerRequest: null }),
  });

  worker.on("completed", (job) => logger.info({ job: job.name, jobId: job.id }, "job completed"));
  worker.on("failed", (job, error) => logger.warn({ job: job?.name, jobId: job?.id, reason: error.message }, "job failed"));
  worker.on("error", (error) => logger.warn({ reason: error.message }, "worker error"));

  // lets the running job finish before the process stops
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => void worker.close().then(() => process.exit(0)));
  }

  logger.info("worker started");

  return worker;
}
