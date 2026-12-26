const evalScript = jest.fn();

jest.mock("../config/redis", () => ({ createRedisConnection: () => ({ eval: evalScript }) }));

import type { Options } from "express-rate-limit";
import { env } from "../config/env";
import { RedisRateStore } from "../middleware/redisRateStore";

describe("redis rate store", () => {

    const store = new RedisRateStore("ai");

    beforeAll(() => {
        env.REDIS_URL = "redis://mocked";
        store.init({ windowMs: 60000 } as Options);
    });
    afterAll(() => { env.REDIS_URL = ""; });

    test("counts in redis under a key per environment and limiter", async () => {
        evalScript.mockResolvedValue([3, 45000]);

        const result = await store.increment("1.2.3.4");

        expect(result.totalHits).toBe(3);
        expect(result.resetTime!.getTime()).toBeGreaterThan(Date.now());
        expect(evalScript).toHaveBeenCalledWith(expect.any(String), 1, "rate:test:ai:1.2.3.4", 60000);
    });

    test("keeps limiting in memory while redis is down", async () => {
        evalScript.mockRejectedValue(new Error("down"));

        await store.increment("5.6.7.8");

        expect((await store.increment("5.6.7.8")).totalHits).toBe(2);
    });
});
