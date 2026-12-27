import { AsyncLocalStorage } from "async_hooks";
import { traceRun } from "./tracing";

export type AiOperation = "summary" | "memory" | "questions" | "chat" | "email" | "transcription" | "indexing" | "brief";

interface AiContext {
  operation: AiOperation;
  doctorId: number;
}

const storage = new AsyncLocalStorage<AiContext>();

export const getAiContext = (): AiContext | undefined => storage.getStore();

// every model call made inside fn is logged under this operation and doctor
export function trackAi<T>(operation: AiOperation, doctorId: number, fn: () => Promise<T>): Promise<T> {
  return storage.run({ operation, doctorId }, () => traceRun({ name: operation, type: "chain", metadata: { doctorId } }, fn));
}
