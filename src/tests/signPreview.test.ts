jest.mock("openai", () => require("./helpers/aiMocks").createOpenAIMock());
jest.mock("../modules/ai/embedding.service", () => require("./helpers/aiMocks").createEmbeddingServiceMock());

import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertConsultation, insertPatient, SUMMARY, EDITED_SUMMARY } from "./helpers/db.helper";
import { mockChatCreate, resetAiMocks } from "./helpers/aiMocks";

describe("reviewing memory changes before signing", () => {

    let doctor: TestDoctor;

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "preview");
    });

    beforeEach(resetAiMocks);

    afterAll(async () => {
        await deleteTestDoctors([doctor.id]);
        await conexionDB.end();
    });

    async function draftWithSummary(): Promise<number> {
        const patientId = await insertPatient(doctor.id, "Fabian");

        return insertConsultation({ patientId, doctorId: doctor.id, aiSummary: SUMMARY });
    }

    test("shows the changes and signs them without asking the model again", async () => {
        const id = await draftWithSummary();

        const preview = await doctor.agent.post(`/consultations/${id}/sign/preview`);
        const signed = await doctor.agent.post(`/consultations/${id}/sign`)
            .send({ memory: preview.body.data.memory, version: preview.body.data.version });

        expect(preview.body.data.changes).toContainEqual({ field: "medications", added: ["Ibuprofeno 400mg"], removed: [] });
        expect(signed.status).toBe(200);
        expect(mockChatCreate).toHaveBeenCalledTimes(1);
    });

    test("rejects an approval made before the summary was edited", async () => {
        const id = await draftWithSummary();
        const preview = await doctor.agent.post(`/consultations/${id}/sign/preview`);

        await doctor.agent.patch(`/consultations/${id}/summary`).send({ edited_summary: JSON.stringify(EDITED_SUMMARY) });
        const signed = await doctor.agent.post(`/consultations/${id}/sign`)
            .send({ memory: preview.body.data.memory, version: preview.body.data.version });

        expect(signed.status).toBe(409);
    });
});
