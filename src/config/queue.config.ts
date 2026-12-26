// the environment is part of the name: one redis serves both, and a local worker
// must never pick up a production job
export const AI_QUEUE_NAME = `ai-${process.env.NODE_ENV ?? "development"}`;

// lower runs first: a doctor is waiting for the summary, nobody waits for the index
export const JOB_PRIORITY = { summary: 1, index: 5 };

export const JOB_OPTIONS = {
  attempts: 2,
  backoff: { type: "exponential" as const, delay: 5000 },
  // finished jobs stay long enough for the browser to read their state
  removeOnComplete: { age: 3600, count: 200 },
  removeOnFail: { age: 24 * 3600, count: 200 },
};

export const WORKER_OPTIONS = {
  // one job at a time keeps the providers' token limit from being hit in bursts
  concurrency: 1,
  // upstash bills per command: these keep an idle worker quiet. new jobs still start at once
  drainDelay: 30,
  stalledInterval: 300000,
};

export const REDIS_COMMAND_TIMEOUT_MS = 5000;
