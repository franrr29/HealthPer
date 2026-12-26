import { BREAKER, RATE_LIMIT_FLOOR } from "../../../config/llm.config";
import { logger } from "../../../config/logger";

// in memory on purpose: one api process today, redis takes over when the queues arrive
const failures = new Map<string, number>();
const pausedUntil = new Map<string, number>();

export const isPaused = (model: string): boolean => (pausedUntil.get(model) ?? 0) > Date.now();

function pause(model: string, ms: number, reason: string): void {
  pausedUntil.set(model, Date.now() + ms);
  logger.warn({ model, ms, reason }, "llm model paused");
}

export function recordSuccess(model: string): void {
  failures.delete(model);
}

export function recordFailure(model: string): void {
  const count = (failures.get(model) ?? 0) + 1;
  failures.set(model, count);

  if (count >= BREAKER.failureThreshold) {
    failures.delete(model);
    pause(model, BREAKER.cooldownMs, "repeated failures");
  }
}

// groq reports reset times like "2m59.56s", "7.66s" or "120ms"
export function parseResetMs(value: string | null): number {
  const units: Record<string, number> = { h: 3600000, m: 60000, s: 1000, ms: 1 };
  let total = 0;

  for (const [, amount, unit] of (value ?? "").matchAll(/([\d.]+)(ms|h|m|s)/g)) {
    total += Number(amount) * units[unit];
  }

  return total;
}

// read on successful answers too, so the next call avoids a 429 instead of reacting to it
export function observeRateLimits(model: string, headers: Headers): void {
  const limits = [
    { remaining: "x-ratelimit-remaining-tokens", reset: "x-ratelimit-reset-tokens", floor: RATE_LIMIT_FLOOR.tokens },
    { remaining: "x-ratelimit-remaining-requests", reset: "x-ratelimit-reset-requests", floor: RATE_LIMIT_FLOOR.requests },
  ];

  for (const { remaining, reset, floor } of limits) {
    const value = headers.get(remaining);
    const resetMs = parseResetMs(headers.get(reset));

    if (value !== null && Number(value) < floor && resetMs > 0) {
      pause(model, resetMs, remaining);
    }
  }
}
