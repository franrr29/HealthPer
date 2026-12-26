import { logger } from "../config/logger";
import { BREAKER } from "../config/llm.config";
import { ExternalServiceError } from "../errors";
import { FallbackLLMProvider } from "../modules/ai/providers/fallbackLLM.provider";
import { isPaused, observeRateLimits, parseResetMs } from "../modules/ai/providers/providerHealth";
import type { LLMProvider } from "../types/llm.types";

const fake = (model: string, generateText: jest.Mock): LLMProvider => ({ model, generateText, generateJSON: jest.fn() });

describe("fallback chain health", () => {

    beforeAll(() => jest.spyOn(logger, "warn").mockImplementation(() => undefined));
    afterAll(() => jest.restoreAllMocks());

    test("stops calling a model that keeps failing", async () => {
        const broken = jest.fn().mockRejectedValue(new ExternalServiceError("down", "a"));
        const chain = new FallbackLLMProvider([fake("broken", broken), fake("backup", jest.fn().mockResolvedValue("ok"))]);

        for (let call = 0; call <= BREAKER.failureThreshold; call++) {
            expect(await chain.generateText("hi")).toBe("ok");
        }

        expect(broken).toHaveBeenCalledTimes(BREAKER.failureThreshold);
    });

    test("pauses a model when its token quota is almost gone", () => {
        observeRateLimits("low-quota", new Headers({ "x-ratelimit-remaining-tokens": "100", "x-ratelimit-reset-tokens": "7.5s" }));

        expect(isPaused("low-quota")).toBe(true);
        expect(parseResetMs("2m59.5s")).toBe(179500);
    });
});
