import { GoogleGenAI } from "@google/genai";
import type { ZodType } from "zod";
import { env } from "../../../config/env";
import { ExternalServiceError } from "../../../errors";
import { withRetry } from "../retry";
import { measureAiCall } from "../aiLog.service";
import { parseJsonAnswer } from "./parseJsonAnswer";
import type { LLMConfig, LLMProvider, RetryConfig } from "../../../types/llm.types";

const PROVIDER_NAME = "gemini";

export class GeminiLLMProvider implements LLMProvider {
  readonly model: string;
  private readonly config: LLMConfig;
  private readonly retry: RetryConfig;
  private readonly client: GoogleGenAI;

  constructor(config: LLMConfig, retry: RetryConfig) {
    this.model = config.model;
    this.config = config;
    this.retry = retry;
    this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY, httpOptions: { timeout: config.timeout } });
  }

  async generateText(prompt: string, systemPrompt?: string): Promise<string> {
    return (await this.complete(prompt, systemPrompt, false)).trim();
  }

  async generateJSON<T>(prompt: string, systemPrompt?: string, schema?: ZodType<T>): Promise<T> {
    return parseJsonAnswer(await this.complete(prompt, systemPrompt, true), PROVIDER_NAME, schema);
  }

  private async complete(prompt: string, systemPrompt: string | undefined, isJson: boolean): Promise<string> {
    const request = () =>
      this.client.models.generateContent({
        model: this.config.model,
        contents: prompt,
        config: {
          systemInstruction: systemPrompt?.trim() || undefined,
          temperature: this.config.temperature,
          maxOutputTokens: this.config.maxTokens,
          ...(isJson && { responseMimeType: "application/json" }),
        },
      });

    const response = await measureAiCall({
      provider: PROVIDER_NAME,
      model: this.config.model,
      input: prompt,
      run: () => withRetry(request, this.retry, PROVIDER_NAME),
      usageOf: ({ usageMetadata }) => ({
        inputTokens: usageMetadata?.promptTokenCount,
        outputTokens: (usageMetadata?.candidatesTokenCount ?? 0) + (usageMetadata?.thoughtsTokenCount ?? 0),
      }),
    });

    if (!response.text) {
      throw new ExternalServiceError("LLM returned empty response", PROVIDER_NAME);
    }

    return response.text;
  }
}
