import type { ZodType } from "zod";

export interface LLMProvider {
  // lets the fallback chain track the health of each model
  readonly model?: string;
  generateText(prompt: string, systemPrompt?: string): Promise<string>;
  generateJSON<T>(prompt: string, systemPrompt?: string, schema?: ZodType<T>): Promise<T>;
}

export interface TranscriptionProvider {
  transcribe(audioBuffer: Buffer, mimetype: string): Promise<string>;
}

export interface EmbeddingProvider {
  embed(texts: string[]): Promise<number[][]>;
}

export interface LLMConfig {
  model: string;
  maxTokens: number;
  temperature: number;
  timeout: number;
}

export interface TranscriptionConfig {
  model: string;
  timeout: number;
  language: string;
}

export interface EmbeddingConfig {
  model: string;
  timeout: number;
  apiVersion: string;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
}

export interface ProviderConfig {
  primary: LLMConfig;
  fallback?: LLMConfig;
  lastResort?: LLMConfig;
  retry: RetryConfig;
}

export interface ToolDefinition {
  name: string;
  description: string;
  // json schema, as the model receives it
  parameters: Record<string, unknown>;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: string;
}

export type ChatMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; toolCalls?: ToolCall[] }
  | { role: "tool"; toolCallId: string; content: string };

export interface ToolTurn {
  content: string | null;
  toolCalls: ToolCall[];
  totalTokens: number;
}

export interface ToolChatProvider {
  readonly model?: string;
  chatWithTools(messages: ChatMessage[], tools: ToolDefinition[], allowTools: boolean): Promise<ToolTurn>;
}
