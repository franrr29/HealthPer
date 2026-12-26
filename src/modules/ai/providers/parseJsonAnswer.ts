import type { ZodType } from "zod";
import { ExternalServiceError } from "../../../errors";

// a malformed answer counts as a provider failure so the chain can try the next one
export function parseJsonAnswer<T>(raw: string, providerName: string, schema?: ZodType<T>): T {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ExternalServiceError("LLM returned invalid JSON", providerName);
  }

  if (!schema) {
    return parsed as T;
  }

  const result = schema.safeParse(parsed);

  if (!result.success) {
    throw new ExternalServiceError("LLM response did not match the expected structure", providerName);
  }

  return result.data;
}
