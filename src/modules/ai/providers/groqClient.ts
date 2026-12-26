import OpenAI from "openai";
import { env } from "../../../config/env";
import { GROQ_BASE_URL } from "../../../config/llm.config";
import { observeRateLimits } from "./providerHealth";

// retries are handled by withRetry, so the sdk's own retries are disabled to avoid stacking them
export const groqClient = new OpenAI({
  apiKey: env.GROQ_API_KEY,
  baseURL: GROQ_BASE_URL,
  maxRetries: 0,
  fetch: async (url, init) => {
    const response = await fetch(url, init);
    // audio uploads have no json body and whisper has its own quota
    const model = typeof init?.body === "string" ? (JSON.parse(init.body) as { model?: string }).model : undefined;

    if (model) observeRateLimits(model, response.headers);

    return response;
  },
});
