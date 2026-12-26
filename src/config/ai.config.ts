// reference prices in usd to estimate what the usage would cost on a paid plan.
// sources disagree and providers change them: check their pricing pages before relying on the totals
export const TOKEN_PRICES_PER_MILLION: Record<string, { input: number; output: number }> = {
  "openai/gpt-oss-120b": { input: 0.33, output: 0.71 },
  "openai/gpt-oss-20b": { input: 0.17, output: 0.36 },
  "gemini-3.5-flash-lite": { input: 0.3, output: 2.5 },
  "gemini-embedding-001": { input: 0.15, output: 0 },
};

export const AUDIO_PRICES_PER_HOUR: Record<string, number> = {
  "whisper-large-v3": 0.111,
  "whisper-large-v3-turbo": 0.04,
};

export const AI_USAGE_WINDOW_DAYS = 30;

export const INPUT_LIMITS = { question: 1000, transcript: 60000, summary: 20000 };

// ai requests allowed per day. the demo account is shared by every visitor, hence the global cap too
export const AI_DAILY_QUOTA = { perDoctor: 100, global: 400 };

// bounds for the chat tool loop: without them a confused model could keep asking forever
export const TOOL_LIMITS = {
  maxRounds: 3,
  maxCalls: 5,
  maxResultChars: 4000,
  maxDurationMs: 30000,
  maxTokens: 12000,
  maxListedConsultations: 20,
};
