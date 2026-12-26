import { traceable } from "langsmith/traceable";
import { env } from "../../config/env";

interface TracedRun {
  name: string;
  type: "chain" | "llm" | "tool" | "embedding";
  // traces leave the app with their content: enable tracing only with fictitious data
  inputs?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  toOutputs?: (result: unknown) => Record<string, unknown>;
}

// runs started inside fn hang from this one in langsmith
export function traceRun<T>({ name, type, inputs = {}, metadata, toOutputs }: TracedRun, fn: () => Promise<T>): Promise<T> {
  if (env.LANGSMITH_TRACING !== "true") return fn();

  const traced = traceable(async (_inputs: Record<string, unknown>) => fn(), {
    name,
    run_type: type,
    metadata,
    ...(toOutputs && { processOutputs: toOutputs }),
  });

  return traced(inputs) as Promise<T>;
}
