import { Queue } from "bullmq";
import { env } from "../../config/env";
import { createRedisConnection } from "../../config/redis";
import { AI_QUEUE_NAME, JOB_OPTIONS, JOB_PRIORITY, REDIS_COMMAND_TIMEOUT_MS } from "../../config/queue.config";
import { logger } from "../../config/logger";
import type { AiJobData, AiJobName } from "../../types/job.types";

let queue: Queue<AiJobData, void, AiJobName> | undefined;

// redis is optional: without it the work runs inside the request, as before
export const isQueueEnabled = (): boolean => Boolean(env.REDIS_URL);

export function getQueue(): Queue<AiJobData, void, AiJobName> {
  queue ??= new Queue(AI_QUEUE_NAME, {
    // fail fast so a redis outage does not hang the request
    connection: createRedisConnection({ maxRetriesPerRequest: 1, commandTimeout: REDIS_COMMAND_TIMEOUT_MS }),
    defaultJobOptions: JOB_OPTIONS,
  });

  return queue;
}

// jobs carry ids only, so no medical data is ever stored in redis.
// returns null when the job could not be queued and the caller has to do the work itself
export async function enqueue(name: AiJobName, data: AiJobData): Promise<string | null> {
  if (!isQueueEnabled()) return null;

  try {
    const job = await getQueue().add(name, data, {
      priority: JOB_PRIORITY[name],
      // a second request while the first is pending returns the same job
      deduplication: { id: `${name}-${data.consultationId}` },
    });

    return job.id ?? null;
  } catch (error) {
    logger.warn({ job: name, reason: (error as Error).message }, "job not queued, running inline");

    return null;
  }
}
