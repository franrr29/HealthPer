import rateLimit from "express-rate-limit";
import { RATE_LIMITS } from "../config/rateLimit.config";
import { RedisRateStore } from "./redisRateStore";

function createLimiter(name: keyof typeof RATE_LIMITS) {
  return rateLimit({
    ...RATE_LIMITS[name],
    store: new RedisRateStore(name),
    message: { success: false, message: "Too many requests, try again later" },
  });
}

// each limiter shares one budget per ip across every route that uses it
const limiter = createLimiter("general");
export const aiLimiter = createLimiter("ai");
export const emailLimiter = createLimiter("email");

export default limiter;
