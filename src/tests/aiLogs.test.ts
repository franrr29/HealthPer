jest.mock("openai", () => require("./helpers/aiMocks").createOpenAIMock());
jest.mock("../modules/ai/embedding.service", () => require("./helpers/aiMocks").createEmbeddingServiceMock());

import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertConsultation, insertPatient } from "./helpers/db.helper";
import { resetAiMocks } from "./helpers/aiMocks";

describe("AI call log", () => {

    let doctor: TestDoctor;

    beforeAll(async () => {
        resetAiMocks();
        doctor = await createTestDoctor(app, "ailogs");
    });

    afterAll(async () => {
        await deleteTestDoctors([doctor.id]);
        await conexionDB.end();
    });

    test("records each model call and summarizes it per operation", async () => {
        const patientId = await insertPatient(doctor.id, "Elena");
        const consultationId = await insertConsultation({ patientId, doctorId: doctor.id, transcript: "Dolor de cabeza" });

        await doctor.agent.post(`/consultations/${consultationId}/summarize`);
        const res = await doctor.agent.get("/doctor/ai-usage");

        expect(res.status).toBe(200);
        expect(res.body.data.operations).toEqual([
            expect.objectContaining({ operation: "summary", calls: 1, fallbackCalls: 0, failedCalls: 0 }),
        ]);
    });
});
