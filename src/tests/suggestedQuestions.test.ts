import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertPatient } from "./helpers/db.helper";
import { mockChatCreate, resetAiMocks } from "./helpers/aiMocks";

jest.mock("openai", () => require("./helpers/aiMocks").createOpenAIMock());

const reply = (content: string) => ({ choices: [{ message: { content } }] });

describe("POST /consultations/suggest-questions", () => {

    let doctor: TestDoctor;
    let patientId: number;

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "questions");
        patientId = await insertPatient(doctor.id);
    });

    afterAll(async () => {
        await deleteTestDoctors([doctor.id]);
        await conexionDB.end();
    });

    beforeEach(() => resetAiMocks());

    const ask = () => doctor.agent.post("/consultations/suggest-questions").send({ transcript: "me duele la cabeza", patient_id: patientId });

    test("returns the validated questions", async () => {
        const questions = [{ question: "Desde cuando?", reason: "evolucion" }];
        mockChatCreate.mockResolvedValue(reply(JSON.stringify({ questions })));

        const res = await ask();

        expect(res.status).toBe(200);
        expect(res.body.questions).toEqual(questions);
    });

    test("falls back to the second model when the first answer is malformed", async () => {
        mockChatCreate
            .mockResolvedValueOnce(reply("Claro, aca van las preguntas"))
            .mockResolvedValueOnce(reply(JSON.stringify({ questions: [] })));

        const res = await ask();

        expect(res.status).toBe(200);
        expect(mockChatCreate).toHaveBeenCalledTimes(2);
    });
});
