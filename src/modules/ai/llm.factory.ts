import { EMBEDDING, LLM_PROVIDER, RETRY, WHISPER, WHISPER_FALLBACK } from "../../config/llm.config";
import { FallbackLLMProvider, FallbackToolChatProvider } from "./providers/fallbackLLM.provider";
import { GeminiEmbeddingProvider } from "./providers/geminiEmbedding.provider";
import { GeminiLLMProvider } from "./providers/geminiLLM.provider";
import { FallbackTranscriptionProvider } from "./providers/fallbackTranscription.provider";
import { GroqLLMProvider } from "./providers/groqLLM.provider";
import { GroqWhisperProvider } from "./providers/groqWhisper.provider";
import type { EmbeddingProvider, LLMProvider, ToolChatProvider, TranscriptionProvider } from "../../types/llm.types";

let llmProvider: LLMProvider | undefined;
let toolChatProvider: ToolChatProvider | undefined;
let transcriptionProvider: TranscriptionProvider | undefined;
let embeddingProvider: EmbeddingProvider | undefined;

export function getLLMProvider(): LLMProvider {
  if (!llmProvider) {
    const { primary, fallback, lastResort, retry } = LLM_PROVIDER;
    const chain: LLMProvider[] = [new GroqLLMProvider(primary, retry)];

    if (fallback) chain.push(new GroqLLMProvider(fallback, retry));
    if (lastResort) chain.push(new GeminiLLMProvider(lastResort, retry));

    llmProvider = new FallbackLLMProvider(chain);
  }

  return llmProvider;
}

// tool calling runs on the groq models only; if they fail the chat falls back to plain retrieval
export function getToolChatProvider(): ToolChatProvider {
  if (!toolChatProvider) {
    const { primary, fallback, retry } = LLM_PROVIDER;
    const chain: ToolChatProvider[] = [new GroqLLMProvider(primary, retry)];

    if (fallback) chain.push(new GroqLLMProvider(fallback, retry));

    toolChatProvider = new FallbackToolChatProvider(chain);
  }

  return toolChatProvider;
}

export function getTranscriptionProvider(): TranscriptionProvider {
  transcriptionProvider ??= new FallbackTranscriptionProvider([
    new GroqWhisperProvider(WHISPER, RETRY),
    new GroqWhisperProvider(WHISPER_FALLBACK, RETRY),
  ]);

  return transcriptionProvider;
}

export function getEmbeddingProvider(): EmbeddingProvider {
  embeddingProvider ??= new GeminiEmbeddingProvider(EMBEDDING, RETRY);

  return embeddingProvider;
}
