const MINUTE_MS = 60 * 1000;

export const RATE_LIMITS = {
  // generous enough for someone clicking through the demo
  general: { windowMs: 15 * MINUTE_MS, max: 100 },
  // endpoints that call paid ai providers
  ai: { windowMs: MINUTE_MS, max: 20 },
  // endpoints that send email
  email: { windowMs: MINUTE_MS, max: 5 },
};
