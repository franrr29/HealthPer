import { TOOL_LIMITS } from "../../../config/ai.config";
import { logger } from "../../../config/logger";
import { ExternalServiceError } from "../../../errors";
import { asData } from "../prompt.service";
import type { ChatMessage, ToolChatProvider, ToolDefinition } from "../../../types/llm.types";

interface ToolLoopInput {
  provider: ToolChatProvider;
  messages: ChatMessage[];
  tools: ToolDefinition[];
  execute: (name: string, args: string) => Promise<string>;
}

// the model asks, this code decides what runs and when to stop
export async function runToolLoop({ provider, messages, tools, execute }: ToolLoopInput): Promise<string> {
  const conversation = [...messages];
  const requested = new Set<string>();
  const startedAt = Date.now();
  let usedTokens = 0;
  let executed = 0;

  for (let round = 1; round <= TOOL_LIMITS.maxRounds; round++) {
    const allowTools =
      round < TOOL_LIMITS.maxRounds &&
      executed < TOOL_LIMITS.maxCalls &&
      usedTokens < TOOL_LIMITS.maxTokens &&
      Date.now() - startedAt < TOOL_LIMITS.maxDurationMs;

    const turn = await provider.chatWithTools(conversation, tools, allowTools);
    usedTokens += turn.totalTokens;

    if (turn.toolCalls.length === 0 || !allowTools) {
      if (turn.content?.trim()) return turn.content.trim();
      break;
    }

    conversation.push({ role: "assistant", content: turn.content, toolCalls: turn.toolCalls });

    // every requested call needs an answer, even the ones that are refused
    for (const call of turn.toolCalls) {
      const key = `${call.name}:${call.arguments}`;
      let result: string;

      if (requested.has(key)) {
        result = "Ya pediste esto, usa la respuesta anterior.";
      } else if (executed >= TOOL_LIMITS.maxCalls) {
        result = "Se alcanzo el limite de herramientas. Responde con lo que tienes.";
      } else {
        requested.add(key);
        executed++;
        // names only: the arguments can hold medical terms
        logger.info({ tool: call.name, round }, "chat tool executed");
        result = await execute(call.name, call.arguments);
      }

      conversation.push({ role: "tool", toolCallId: call.id, content: asData("tool_result", result) });
    }
  }

  throw new ExternalServiceError("The assistant did not produce an answer", "llm");
}
