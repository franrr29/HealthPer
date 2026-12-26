import { AI_USAGE_WINDOW_DAYS, AUDIO_PRICES_PER_HOUR, TOKEN_PRICES_PER_MILLION } from "../../config/ai.config";
import { LLM_FALLBACK, LLM_LAST_RESORT, WHISPER_FALLBACK } from "../../config/llm.config";
import { logger } from "../../config/logger";
import { looksLikeInjection } from "../../utils/promptSafety";
import { getAiContext } from "./aiContext";
import * as aiLogRepository from "./aiLog.repository";
import { traceRun } from "./tracing";
import type { AiCallUsage, AiUsageRow } from "../../types/aiLog.types";

const FALLBACK_MODELS = new Set([LLM_FALLBACK.model, LLM_LAST_RESORT.model, WHISPER_FALLBACK.model]);

export function estimateCostUsd(model: string, usage: AiCallUsage): number | null {
  const tokenPrice = TOKEN_PRICES_PER_MILLION[model];
  const audioPrice = AUDIO_PRICES_PER_HOUR[model];

  if (tokenPrice && usage.inputTokens !== undefined) {
    return (usage.inputTokens * tokenPrice.input + (usage.outputTokens ?? 0) * tokenPrice.output) / 1_000_000;
  }

  if (audioPrice && usage.audioSeconds !== undefined) {
    return (usage.audioSeconds / 3600) * audioPrice;
  }

  return null;
}

interface AiCall<T> {
  provider: string;
  model: string;
  // only inspected for injection patterns, never stored
  input?: string;
  run: () => Promise<T>;
  usageOf?: (result: T) => AiCallUsage;
}

// what each provider returns, reduced to what is worth reading in a trace
function describeResult(result: unknown, usage: AiCallUsage): Record<string, unknown> {
  const reply = result as { choices?: { message?: unknown }[]; text?: string };

  return {
    content: reply.choices?.[0]?.message ?? reply.text ?? null,
    ...(usage.inputTokens !== undefined && {
      usage_metadata: {
        input_tokens: usage.inputTokens,
        output_tokens: usage.outputTokens ?? 0,
        total_tokens: usage.inputTokens + (usage.outputTokens ?? 0),
      },
    }),
  };
}

export async function measureAiCall<T>({ provider, model, input, run, usageOf }: AiCall<T>): Promise<T> {
  const context = getAiContext();

  // evals and scripts run outside a request and are not logged
  if (!context) {
    return run();
  }

  const startedAt = Date.now();
  const isSuspicious = input !== undefined && looksLikeInjection(input);

  if (isSuspicious) {
    logger.warn({ operation: context.operation }, "possible prompt injection in model input");
  }

  const save = async (status: "ok" | "error", usage: AiCallUsage) => {
    try {
      await aiLogRepository.create({
        ...context,
        provider,
        model,
        inputTokens: usage.inputTokens ?? null,
        outputTokens: usage.outputTokens ?? null,
        estimatedCostUsd: estimateCostUsd(model, usage),
        latencyMs: Date.now() - startedAt,
        isFallback: FALLBACK_MODELS.has(model),
        isSuspicious,
        status,
      });
    } catch (error) {
      // swallowed on purpose: losing a log line must never fail the doctor's request
      logger.warn({ reason: (error as Error).message }, "ai log not saved");
    }
  };

  try {
    const result = await traceRun(
      {
        name: model,
        type: "llm",
        inputs: input === undefined ? {} : { input },
        metadata: { ls_provider: provider, ls_model_name: model },
        toOutputs: (reply) => describeResult(reply, usageOf?.(reply as T) ?? {}),
      },
      run
    );
    await save("ok", usageOf?.(result) ?? {});

    return result;
  } catch (error) {
    await save("error", {});
    throw error;
  }
}

export async function getAiUsage(doctorId: number): Promise<{ days: number; operations: AiUsageRow[] }> {
  const operations = await aiLogRepository.summarizeByOperation(doctorId, AI_USAGE_WINDOW_DAYS);

  return { days: AI_USAGE_WINDOW_DAYS, operations };
}
