import OpenAI from "openai";
import type { ZodType } from "zod";
import { ExternalServiceError } from "../../../errors";
import { withRetry } from "../retry";
import { measureAiCall } from "../aiLog.service";
import { groqClient } from "./groqClient";
import { parseJsonAnswer } from "./parseJsonAnswer";
import type { LLMConfig, LLMProvider, RetryConfig } from "../../../types/llm.types";

const PROVIDER_NAME = "groq";

export class GroqLLMProvider implements LLMProvider {
  readonly model: string;
  private readonly config: LLMConfig;
  private readonly retry: RetryConfig;
  private readonly client: OpenAI;

  constructor(config: LLMConfig, retry: RetryConfig, client: OpenAI = groqClient) {
    this.model = config.model;
    this.config = config;
    this.retry = retry;
    this.client = client;
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    const raw = await this.complete(prompt, systemPrompt, false);

    return raw.trim();
  }

  async generateJSON<T>(prompt: string, systemPrompt?: string, schema?: ZodType<T>): Promise<T> {
    const raw = await this.complete(prompt, systemPrompt, true);

    return parseJsonAnswer(raw, PROVIDER_NAME, schema);
  }

  private async complete(prompt: string, systemPrompt: string | undefined, isJson: boolean): Promise<string> {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (systemPrompt?.trim()) {
      messages.push({ role: "system", content: systemPrompt });
    }

    messages.push({ role: "user", content: prompt });

    const request = () =>
      this.client.chat.completions.create(
        {
          model: this.config.model,
          messages,
          max_completion_tokens: this.config.maxTokens,
          temperature: this.config.temperature,
          ...(isJson && { response_format: { type: "json_object" as const } }),
        },
        { timeout: this.config.timeout }
      );

    const response = await measureAiCall({
      provider: PROVIDER_NAME,
      model: this.config.model,
      input: prompt,
      run: () => withRetry(request, this.retry, PROVIDER_NAME),
      usageOf: ({ usage }) => ({ inputTokens: usage?.prompt_tokens, outputTokens: usage?.completion_tokens }),
    });

    const content = response.choices[0]?.message.content;

    if (!content) {
      throw new ExternalServiceError("LLM returned empty response", PROVIDER_NAME);
    }

    return content;
  }
}
