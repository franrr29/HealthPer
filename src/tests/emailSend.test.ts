import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { SUMMARY, insertConsultation, insertPatient } from "./helpers/db.helper";

const mockSend = jest.fn();

jest.mock("resend", () => ({
    Resend: jest.fn().mockImplementation(() => ({ emails: { send: (...args: unknown[]) => mockSend(...args) } })),
}));

describe("POST /consultations/:id/send-email", () => {

    let doctor: TestDoctor;

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "email");
    });

    afterAll(async () => {
        await deleteTestDoctors([doctor.id]);
        await conexionDB.end();
    });

    test("502 instead of success when resend rejects the message", async () => {
        const patientId = await insertPatient(doctor.id);
        await conexionDB.query("UPDATE patients SET email = ? WHERE id = ?", [`p${patientId}.${Date.now()}@test.com`, patientId]);
        const consultationId = await insertConsultation({ patientId, doctorId: doctor.id, status: "signed", aiSummary: SUMMARY });

        mockSend.mockResolvedValueOnce({ data: null, error: { name: "validation_error", message: "domain not verified" } });

        const res = await doctor.agent.post(`/consultations/${consultationId}/send-email`).send({ emailContent: "<p>hola</p>" });

        expect(res.status).toBe(502);
        expect(res.body.success).toBe(false);
    });
});
