import "dotenv/config";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { startWorker } from "./modules/jobs/worker";

if (!env.REDIS_URL) {
  logger.error("REDIS_URL is required to run the worker");
  process.exit(1);
}

startWorker();
