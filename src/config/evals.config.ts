import type { LLMConfig } from "../types/llm.types";

// a different model family than the one being judged
export const JUDGE: LLMConfig = {
  model: "qwen/qwen3.8-27b",
  maxTokens: 2048,
  temperature: 0,
  timeout: 30000,
};

// groq free tier allows few tokens per minute, so cases run one at a time with a pause
export const EVAL_PAUSE_MS = 20000;

// written by full eval runs and shown in the quality page
export const EVAL_REPORT_PATH = "evals-report.json";

export const EVAL_DATASET_PREFIX = "healthper-evals";
