import type { RequestHandler } from "express";
import type { Redis } from "ioredis";
import { AI_DAILY_QUOTA } from "../config/ai.config";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { REDIS_COMMAND_TIMEOUT_MS } from "../config/queue.config";
import { createRedisConnection } from "../config/redis";

const DAY_SECONDS = 24 * 60 * 60;

let redis: Redis | undefined;

// counts in redis so the limit holds across restarts and instances
async function countToday(key: string): Promise<number> {
  redis ??= createRedisConnection({ maxRetriesPerRequest: 1, commandTimeout: REDIS_COMMAND_TIMEOUT_MS });

  const dailyKey = `ai-quota:${new Date().toISOString().slice(0, 10)}:${key}`;
  const count = await redis.incr(dailyKey);

  if (count === 1) await redis.expire(dailyKey, DAY_SECONDS);

  return count;
}

export const aiQuota: RequestHandler = async (req, res, next) => {
  if (!env.REDIS_URL || !req.user) {
    next();
    return;
  }

  try {
    const isOverDoctorQuota = (await countToday(`doctor:${req.user.id}`)) > AI_DAILY_QUOTA.perDoctor;

    // a doctor already over the limit must not keep consuming the shared one
    if (isOverDoctorQuota || (await countToday("global")) > AI_DAILY_QUOTA.global) {
      res.status(429).json({
        success: false,
        message: "Daily AI limit reached, try again tomorrow",
        code: "AI_QUOTA_EXCEEDED",
      });
      return;
    }
  } catch (error) {
    // fails open on purpose: a redis outage must not stop consultations, the per ip limiter still applies
    logger.warn({ reason: (error as Error).message }, "ai quota not checked");
  }

  next();
};
