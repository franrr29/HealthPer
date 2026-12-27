import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { conexionDB } from "../../config/db";
import type { Appointment, AppointmentStatus, NewAppointment } from "../../types/care.types";

type AppointmentRow = Appointment & RowDataPacket;
type SignedNoteRow = { created_at: Date; note: unknown } & RowDataPacket;

const SELECT_APPOINTMENT = `SELECT a.id, a.patient_id, p.name AS patient_name, a.starts_at, a.duration_min, a.reason, a.status
  FROM appointments a
  JOIN patients p ON p.id = a.patient_id`;

export async function listBetween(doctorId: number, from: Date, to: Date): Promise<Appointment[]> {
  const [rows] = await conexionDB.query<AppointmentRow[]>(
    `${SELECT_APPOINTMENT} WHERE a.doctor_id = ? AND a.starts_at >= ? AND a.starts_at < ? ORDER BY a.starts_at, a.id`,
    [doctorId, from, to]
  );

  return rows;
}

export async function getById(id: number, doctorId: number): Promise<Appointment | null> {
  const [rows] = await conexionDB.query<AppointmentRow[]>(
    `${SELECT_APPOINTMENT} WHERE a.id = ? AND a.doctor_id = ?`,
    [id, doctorId]
  );

  return rows[0] ?? null;
}

export async function create(doctorId: number, appointment: NewAppointment): Promise<number> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "INSERT INTO appointments (doctor_id, patient_id, starts_at, duration_min, reason) VALUES (?, ?, ?, ?, ?)",
    [doctorId, appointment.patient_id, appointment.starts_at, appointment.duration_min, appointment.reason]
  );

  return result.insertId;
}

export async function updateStatus(id: number, doctorId: number, status: AppointmentStatus): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "UPDATE appointments SET status = ? WHERE id = ? AND doctor_id = ?",
    [status, id, doctorId]
  );

  return result.affectedRows > 0;
}

export async function getSignedNotes(
  patientId: number,
  doctorId: number,
  limit: number
): Promise<{ created_at: Date; note: unknown }[]> {
  const [rows] = await conexionDB.query<SignedNoteRow[]>(
    `SELECT created_at, COALESCE(edited_summary, ai_summary) AS note
     FROM consultations
     WHERE patient_id = ? AND doctor_id = ? AND status = 'signed'
     ORDER BY created_at DESC, id DESC
     LIMIT ?`,
    [patientId, doctorId, limit]
  );

  return rows;
}
