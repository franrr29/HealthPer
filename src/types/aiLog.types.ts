import type { AiOperation } from "../modules/ai/aiContext";

export interface AiCallUsage {
  inputTokens?: number;
  outputTokens?: number;
  audioSeconds?: number;
}

export interface AiLogEntry {
  doctorId: number;
  operation: AiOperation;
  provider: string;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
  estimatedCostUsd: number | null;
  latencyMs: number;
  isFallback: boolean;
  isSuspicious: boolean;
  status: "ok" | "error";
}

export interface AiUsageRow {
  operation: AiOperation;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  avgLatencyMs: number;
  fallbackCalls: number;
  failedCalls: number;
  suspiciousCalls: number;
}
