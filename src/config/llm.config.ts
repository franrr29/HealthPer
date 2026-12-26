import type {
  EmbeddingConfig,
  LLMConfig,
  ProviderConfig,
  RetryConfig,
  TranscriptionConfig,
} from "../types/llm.types";

export const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

export const RATE_LIMIT_WARNING_THRESHOLD = 5;

export const LLM_PRIMARY: LLMConfig = {
  model: "openai/gpt-oss-120b",
  maxTokens: 4096,
  temperature: 0.3,
  timeout: 30000,
};

// separate model on purpose: groq rate limits are per model
export const LLM_FALLBACK: LLMConfig = {
  model: "openai/gpt-oss-20b",
  maxTokens: 4096,
  temperature: 0.3,
  timeout: 30000,
};

// a different provider, used when both groq models fail or are out of quota.
// its free tier may use the data to improve google products: demo data only
export const LLM_LAST_RESORT: LLMConfig = {
  model: "gemini-3.5-flash-lite",
  maxTokens: 8192,
  temperature: 0.3,
  timeout: 30000,
};

// a model is skipped for a while after failing this many times in a row
export const BREAKER = { failureThreshold: 3, cooldownMs: 60000 };

// below these remaining values groq is paused until its counter resets
export const RATE_LIMIT_FLOOR = { tokens: 1500, requests: 2 };

export const WHISPER_FALLBACK: TranscriptionConfig = {
  model: "whisper-large-v3-turbo",
  timeout: 30000,
  language: "es",
};

export const WHISPER: TranscriptionConfig = {
  model: "whisper-large-v3",
  timeout: 30000,
  language: "es",
};

export const EMBEDDING: EmbeddingConfig = {
  model: "gemini-embedding-001",
  timeout: 15000,
  apiVersion: "v1",
};

export const RETRY: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
};

export const LLM_PROVIDER: ProviderConfig = {
  primary: LLM_PRIMARY,
  fallback: LLM_FALLBACK,
  lastResort: LLM_LAST_RESORT,
  retry: RETRY,
};
