import type { ZodType } from "zod";
import { logger } from "../../../config/logger";
import { ExternalServiceError } from "../../../errors";
import type { LLMProvider } from "../../../types/llm.types";
import { isPaused, recordFailure, recordSuccess } from "./providerHealth";

export class FallbackLLMProvider implements LLMProvider {
  private readonly providers: readonly LLMProvider[];

  constructor(providers: readonly LLMProvider[]) {
    this.providers = providers;
  }

  generateText(prompt: string, systemPrompt?: string): Promise<string> {
    return this.runWithFallback((provider) => provider.generateText(prompt, systemPrompt));
  }

  generateJSON<T>(prompt: string, systemPrompt?: string, schema?: ZodType<T>): Promise<T> {
    return this.runWithFallback((provider) => provider.generateJSON<T>(prompt, systemPrompt, schema));
  }

  private async runWithFallback<T>(call: (provider: LLMProvider) => Promise<T>): Promise<T> {
    let lastError: ExternalServiceError | undefined;

    const healthy = this.providers.filter((provider) => !provider.model || !isPaused(provider.model));
    // with everything paused it is better to try than to fail without calling anyone
    const candidates = healthy.length > 0 ? healthy : this.providers;

    for (const [index, provider] of candidates.entries()) {
      try {
        const answer = await call(provider);

        if (provider.model) recordSuccess(provider.model);

        return answer;
      } catch (error) {
        // only upstream failures justify trying another provider
        if (!(error instanceof ExternalServiceError)) {
          throw error;
        }

        lastError = error;

        if (provider.model) recordFailure(provider.model);

        if (index < candidates.length - 1) {
          logger.warn({ provider: error.provider, model: provider.model }, "llm provider failed, trying fallback");
        }
      }
    }

    throw lastError ?? new ExternalServiceError("No LLM provider available");
  }
}
