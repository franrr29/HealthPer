// resets the demo account data. it only touches the demo doctor and indexes its own visits
import "dotenv/config";
import bcrypt from "bcrypt";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { BCRYPT_ROUNDS, DEMO_DOCTOR_EMAIL } from "../config/auth.config";
import { conexionDB, withTransaction } from "../config/db";
import { logger } from "../config/logger";
import { indexConsultation } from "../modules/ai/indexing.service";
import { DEMO_PATIENTS } from "./demoData";

const EMBEDDING_PAUSE_MS = 700;
const DAY_MS = 86_400_000;

function at(dayOffset: number, time = "10:00"): Date {
  const date = new Date(Date.now() + dayOffset * DAY_MS);
  const [hours, minutes] = time.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);

  return date;
}

async function getDemoDoctorId(): Promise<number> {
  const [rows] = await conexionDB.query<RowDataPacket[]>("SELECT id FROM doctors WHERE email = ?", [DEMO_DOCTOR_EMAIL]);

  // kept between runs so its ai usage history survives
  if (rows.length > 0) return rows[0].id;

  return withTransaction(async (db) => {
    const [doctor] = await db.execute<ResultSetHeader>(
      "INSERT INTO doctors (name, email, specialty, role, email_verified) VALUES (?, ?, ?, ?, TRUE)",
      ["Dr. Demo", DEMO_DOCTOR_EMAIL, "General Medicine", "doctor"]
    );
    await db.execute(
      `INSERT INTO auth_accounts (user_id, account_id, provider_id, password, created_at, updated_at)
       VALUES (?, ?, 'credential', ?, NOW(3), NOW(3))`,
      [doctor.insertId, String(doctor.insertId), await bcrypt.hash("demo123", BCRYPT_ROUNDS)]
    );

    return doctor.insertId;
  });
}

async function seedDemo(): Promise<void> {
  const doctorId = await getDemoDoctorId();
  const toIndex: { patientId: number; consultationId: number; transcript: string }[] = [];

  // all or nothing: a failure must not leave the demo half empty
  await withTransaction(async (db) => {
    // consultations have no cascade from the doctor, the rest follows the patient
    await db.query("DELETE FROM consultations WHERE doctor_id = ?", [doctorId]);
    await db.query("DELETE FROM patients WHERE doctor_id = ?", [doctorId]);

    for (const [index, patient] of DEMO_PATIENTS.entries()) {
      const slug = patient.name.toLowerCase().replace(/\s+/g, ".");
      const [created] = await db.execute<ResultSetHeader>(
        `INSERT INTO patients (doctor_id, name, birth_date, gender, national_id, email, phone, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [doctorId, patient.name, patient.birth_date, patient.gender, `MRN-${10421 + index}`, `${slug}@example.com`,
          `(555) 010-${1200 + index * 7}`, at(-(patient.visits[0].daysAgo + 1))]
      );
      const patientId = created.insertId;

      for (const visit of patient.visits) {
        const isSigned = visit.isSigned !== false;
        const visitedAt = at(-visit.daysAgo);
        const [consultation] = await db.execute<ResultSetHeader>(
          `INSERT INTO consultations (patient_id, doctor_id, transcript, ai_summary, status, created_at, signed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [patientId, doctorId, visit.transcript, JSON.stringify(visit.note), isSigned ? "signed" : "draft", visitedAt,
            isSigned ? new Date(visitedAt.getTime() + 2 * 3_600_000) : null]
        );

        if (isSigned) toIndex.push({ patientId, consultationId: consultation.insertId, transcript: visit.transcript });
      }

      const { chronic_diseases, allergies, medications, recurrent_symptoms, master_summary } = patient.memory;
      await db.execute(
        `INSERT INTO patient_memory (patient_id, chronic_diseases, allergies, medications, recurrent_symptoms, master_summary)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [patientId, JSON.stringify(chronic_diseases), JSON.stringify(allergies), JSON.stringify(medications),
          JSON.stringify(recurrent_symptoms), master_summary]
      );

      for (const task of patient.followUps) {
        await db.execute(
          `INSERT INTO follow_ups (doctor_id, patient_id, title, category, due_date, status, completed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [doctorId, patientId, task.title, task.category, at(task.inDays), task.isDone ? "done" : "open",
            task.isDone ? new Date() : null]
        );
      }

      for (const appointment of patient.appointments) {
        await db.execute(
          "INSERT INTO appointments (doctor_id, patient_id, starts_at, reason, status) VALUES (?, ?, ?, ?, ?)",
          [doctorId, patientId, at(appointment.inDays, appointment.time), appointment.reason,
            appointment.isCompleted ? "completed" : "scheduled"]
        );
      }
    }
  });

  logger.info(`demo data ready: ${DEMO_PATIENTS.length} patients, indexing ${toIndex.length} signed visits`);

  for (const { patientId, consultationId, transcript } of toIndex) {
    await indexConsultation(patientId, consultationId, transcript);
    await new Promise((resolve) => setTimeout(resolve, EMBEDDING_PAUSE_MS));
  }

  logger.info("demo seed completed");
}

seedDemo()
  .catch((error) => {
    logger.error(error, "demo seed failed");
    process.exitCode = 1;
  })
  .finally(() => process.exit());
