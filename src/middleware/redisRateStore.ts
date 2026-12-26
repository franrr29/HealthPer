import { MemoryStore } from "express-rate-limit";
import type { ClientRateLimitInfo, Options, Store } from "express-rate-limit";
import type { Redis } from "ioredis";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { REDIS_COMMAND_TIMEOUT_MS } from "../config/queue.config";
import { createRedisConnection } from "../config/redis";

// counting and setting the expiry in one script: a key can never be left without one
const INCREMENT_SCRIPT = `
local hits = redis.call("INCR", KEYS[1])
local ttl = redis.call("PTTL", KEYS[1])
if ttl < 0 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {hits, ttl}
`;

let redis: Redis | undefined;

function getConnection(): Redis {
  redis ??= createRedisConnection({ maxRetriesPerRequest: 1, commandTimeout: REDIS_COMMAND_TIMEOUT_MS });

  return redis;
}

// counts survive restarts in redis. without it, or while it is down, they are kept in memory
export class RedisRateStore implements Store {
  private readonly fallback = new MemoryStore();
  private windowMs = 0;

  constructor(private readonly name: string) {}

  init(options: Options): void {
    this.windowMs = options.windowMs;
    this.fallback.init(options);
  }

  async increment(key: string): Promise<ClientRateLimitInfo> {
    if (!env.REDIS_URL) return this.fallback.increment(key);

    try {
      const [totalHits, ttl] = (await getConnection().eval(INCREMENT_SCRIPT, 1, this.buildKey(key), this.windowMs)) as [number, number];

      return { totalHits, resetTime: new Date(Date.now() + ttl) };
    } catch (error) {
      logger.warn({ reason: (error as Error).message }, "rate limit counted in memory");

      return this.fallback.increment(key);
    }
  }

  async decrement(key: string): Promise<void> {
    if (!env.REDIS_URL) return this.fallback.decrement(key);

    await getConnection().decr(this.buildKey(key));
  }

  async resetKey(key: string): Promise<void> {
    await this.fallback.resetKey(key);

    if (env.REDIS_URL) await getConnection().del(this.buildKey(key));
  }

  // one redis serves development and production
  private buildKey(key: string): string {
    return `rate:${env.NODE_ENV}:${this.name}:${key}`;
  }
}
