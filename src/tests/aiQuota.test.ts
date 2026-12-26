const incr = jest.fn();

jest.mock("../config/redis", () => ({ createRedisConnection: () => ({ incr, expire: jest.fn() }) }));

import type { Request, Response } from "express";
import { AI_DAILY_QUOTA } from "../config/ai.config";
import { env } from "../config/env";
import { aiQuota } from "../middleware/aiQuota";

describe("daily ai quota", () => {

    const request = { user: { id: 1 } } as unknown as Request;
    const response = () => ({ status: jest.fn().mockReturnThis(), json: jest.fn() }) as unknown as Response;

    beforeAll(() => { env.REDIS_URL = "redis://mocked"; });
    afterAll(() => { env.REDIS_URL = ""; });

    test("lets a doctor under the limit through and stops one over it", async () => {
        const next = jest.fn();
        const blocked = response();

        incr.mockResolvedValue(2);
        await aiQuota(request, response(), next);

        incr.mockResolvedValue(AI_DAILY_QUOTA.perDoctor + 1);
        await aiQuota(request, blocked, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(blocked.status).toHaveBeenCalledWith(429);
    });
});
