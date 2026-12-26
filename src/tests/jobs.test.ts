import { UnrecoverableError } from "bullmq";
import { ConflictError, ExternalServiceError } from "../errors";
import * as consultationService from "../modules/consultation/consultation.service";
import { processJob } from "../modules/jobs/processJob";

const data = { consultationId: 1, doctorId: 1 };

describe("queued jobs", () => {

    afterEach(() => jest.restoreAllMocks());

    test("do not retry what can never succeed", async () => {
        jest.spyOn(consultationService, "summarizeConsultation").mockRejectedValue(new ConflictError("Already signed"));

        await expect(processJob("summary", data)).rejects.toThrow(UnrecoverableError);
    });

    test("retry provider failures without leaking internal errors", async () => {
        const summarize = jest.spyOn(consultationService, "summarizeConsultation");

        summarize.mockRejectedValueOnce(new ExternalServiceError("groq request failed", "groq"));
        await expect(processJob("summary", data)).rejects.toThrow("groq request failed");

        summarize.mockRejectedValueOnce(new Error("secret internal detail"));
        await expect(processJob("summary", data)).rejects.toThrow("The job could not be completed");
    });
});
