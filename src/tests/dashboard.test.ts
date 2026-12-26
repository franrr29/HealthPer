import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertConsultation, insertPatient, SUMMARY } from "./helpers/db.helper";

describe("dashboard data", () => {

    let doctor: TestDoctor;
    let otherDoctor: TestDoctor;

    beforeAll(async () => {
        doctor = await createTestDoctor(app, "dashboard");
        otherDoctor = await createTestDoctor(app, "dashboard.other");

        const ana = await insertPatient(doctor.id, "Ana");
        await insertPatient(doctor.id, "Bruno");
        await insertPatient(doctor.id, "Carla");
        await insertConsultation({ patientId: ana, doctorId: doctor.id, status: "signed", aiSummary: SUMMARY });
        await insertConsultation({ patientId: ana, doctorId: doctor.id, status: "draft" });

        const foreign = await insertPatient(otherDoctor.id, "Ajeno");
        await insertConsultation({ patientId: foreign, doctorId: otherDoctor.id });
    });

    afterAll(async () => {
        await deleteTestDoctors([doctor.id, otherDoctor.id]);
        await conexionDB.end();
    });

    const names = (res: { body: { data: { items: { name: string }[] } } }) => res.body.data.items.map((p) => p.name);

    test("pages patients by cursor without repeating any, and searches by name", async () => {
        const first = await doctor.agent.get("/patients?limit=2");
        const second = await doctor.agent.get(`/patients?limit=2&cursor=${first.body.data.nextCursor}`);

        expect(names(first)).toEqual(["Ana", "Bruno"]);
        expect(names(second)).toEqual(["Carla"]);
        expect(second.body.data.nextCursor).toBeNull();
        expect(names(await doctor.agent.get("/patients?search=bru"))).toEqual(["Bruno"]);
    });

    test("lists only the doctor's consultations, without transcripts", async () => {
        const first = await doctor.agent.get("/consultations?limit=1");
        const second = await doctor.agent.get(`/consultations?limit=1&cursor=${first.body.data.nextCursor}`);
        const items = [...first.body.data.items, ...second.body.data.items];

        expect(items).toHaveLength(2);
        expect(new Set(items.map((c) => c.id)).size).toBe(2);
        expect(items.every((c) => c.patient_name === "Ana" && !("transcript" in c))).toBe(true);
        expect(second.body.data.nextCursor).toBeNull();
    });

    test("returns the insights of the logged in doctor", async () => {
        const res = await doctor.agent.get("/doctor/insights");

        expect(res.status).toBe(200);
        expect(res.body.data.totalPatients).toBe(3);
        expect(res.body.data.monthlyConsultations).toHaveLength(12);
        expect(res.body.data.monthlyConsultations[11]).toBe(2);
        expect(res.body.data.editedSummaryRate).toBe(0);
    });

    test("reuses an empty draft instead of creating another one", async () => {
        const patientId = await insertPatient(doctor.id, "Dario");
        const open = () => doctor.agent.post("/consultations").send({ patient_id: patientId });

        const first = await open();
        const second = await open();

        expect(second.body.data.id).toBe(first.body.data.id);
    });

    test("does not show another doctor's patient history", async () => {
        const patients = await otherDoctor.agent.get("/patients");
        const res = await doctor.agent.get(`/patients/${patients.body.data.items[0].id}/consultations`);

        expect(res.status).toBe(404);
    });
});
