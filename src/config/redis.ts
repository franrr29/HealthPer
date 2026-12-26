import { Redis, RedisOptions } from "ioredis";
import { env } from "./env";
import { logger } from "./logger";

export function createRedisConnection(options: RedisOptions): Redis {
  const connection = new Redis(env.REDIS_URL as string, options);
  // without a listener ioredis prints every reconnection error on its own
  connection.on("error", (error) => logger.warn({ reason: error.message }, "redis connection error"));

  return connection;
}
