import type { ZodType } from "zod";
import { logger } from "../../../config/logger";
import { ExternalServiceError } from "../../../errors";
import type { ChatMessage, LLMProvider, ToolChatProvider, ToolDefinition, ToolTurn } from "../../../types/llm.types";
import { isPaused, recordFailure, recordSuccess } from "./providerHealth";

export class FallbackLLMProvider implements LLMProvider {
  private readonly providers: readonly LLMProvider[];

  constructor(providers: readonly LLMProvider[]) {
    this.providers = providers;
  }

  generateText(prompt: string, systemPrompt?: string): Promise<string> {
    return runWithFallback(this.providers, (provider) => provider.generateText(prompt, systemPrompt));
  }

  generateJSON<T>(prompt: string, systemPrompt?: string, schema?: ZodType<T>): Promise<T> {
    return runWithFallback(this.providers, (provider) => provider.generateJSON<T>(prompt, systemPrompt, schema));
  }
}

export class FallbackToolChatProvider implements ToolChatProvider {
  constructor(private readonly providers: readonly ToolChatProvider[]) {}

  chatWithTools(messages: ChatMessage[], tools: ToolDefinition[], allowTools: boolean): Promise<ToolTurn> {
    return runWithFallback(this.providers, (provider) => provider.chatWithTools(messages, tools, allowTools));
  }
}

async function runWithFallback<P extends { readonly model?: string }, T>(
  providers: readonly P[],
  call: (provider: P) => Promise<T>
): Promise<T> {
  let lastError: ExternalServiceError | undefined;

  const healthy = providers.filter((provider) => !provider.model || !isPaused(provider.model));
  // with everything paused it is better to try than to fail without calling anyone
  const candidates = healthy.length > 0 ? healthy : providers;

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
