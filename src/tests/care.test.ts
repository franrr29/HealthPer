import app from "../app";
import { conexionDB } from "../config/db";
import { createTestDoctor, deleteTestDoctors, TestDoctor } from "./helpers/auth.helper";
import { insertPatient } from "./helpers/db.helper";
import { daysUntilDue, guessCategory, needsFollowUp } from "../modules/followUp/followUp.parser";

describe("follow up parser", () => {
  test("reads the delay from the signed plan", () => {
    expect(daysUntilDue("Return in 2 weeks")).toBe(14);
    expect(daysUntilDue("Control en 3 meses")).toBe(90);
    expect(daysUntilDue("Return if it gets worse")).toBe(30);
  });

  test("skips plans with nothing pending and guesses the category", () => {
    expect(needsFollowUp("No scheduled follow-up needed.")).toBe(false);
    expect(guessCategory("Repeat HbA1c in 3 months")).toBe("labs");
  });
});

describe("follow ups and agenda", () => {
  let doctor: TestDoctor;
  let otherDoctor: TestDoctor;
  let patientId: number;

  beforeAll(async () => {
    doctor = await createTestDoctor(app, "care");
    otherDoctor = await createTestDoctor(app, "care.other");
    patientId = await insertPatient(doctor.id, "Emily");
  });

  afterAll(async () => {
    await deleteTestDoctors([doctor.id, otherDoctor.id]);
    await conexionDB.end();
  });

  test("marks a past task as overdue and hides it from other doctors", async () => {
    const created = await doctor.agent.post("/follow-ups").send({ patient_id: patientId, title: "Call", due_date: "2020-01-01" });
    expect(created.status).toBe(201);

    const own = await doctor.agent.get("/follow-ups");
    expect(own.body.data).toMatchObject([{ patient_name: "Emily", due_date: "2020-01-01", is_overdue: true }]);
    expect((await otherDoctor.agent.get("/follow-ups")).body.data).toEqual([]);

    const foreign = await otherDoctor.agent.patch(`/follow-ups/${created.body.data.id}`).send({ status: "done" });
    expect(foreign.status).toBe(404);
  });

  test("books only the doctor's own patients and lists them by date range", async () => {
    const appointment = { patient_id: patientId, starts_at: "2030-05-02T10:00:00.000Z", reason: "Check-up" };
    expect((await otherDoctor.agent.post("/appointments").send(appointment)).status).toBe(404);
    expect((await doctor.agent.post("/appointments").send(appointment)).status).toBe(201);

    const week = await doctor.agent.get("/appointments?from=2030-05-01T00:00:00Z&to=2030-05-08T00:00:00Z");
    expect(week.body.data).toMatchObject([{ patient_name: "Emily", starts_at: "2030-05-02T10:00:00.000Z" }]);
  });

  test("refuses to brief a patient without signed visits", async () => {
    const week = await doctor.agent.get("/appointments?from=2030-05-01T00:00:00Z&to=2030-05-08T00:00:00Z");
    const res = await doctor.agent.post(`/appointments/${week.body.data[0].id}/brief`);

    expect(res.status).toBe(400);
  });
});
