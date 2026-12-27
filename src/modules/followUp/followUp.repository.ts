import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { conexionDB } from "../../config/db";
import { MAX_LISTED_FOLLOW_UPS } from "../../config/care.config";
import type { FollowUp, FollowUpStatus, NewFollowUp } from "../../types/care.types";

export async function list(doctorId: number, status: FollowUpStatus): Promise<FollowUp[]> {
  // the date is formatted by mysql so no timezone can move it a day
  const [rows] = await conexionDB.query<(FollowUp & RowDataPacket)[]>(
    `SELECT f.id, f.patient_id, p.name AS patient_name, f.consultation_id, f.title, f.category,
            DATE_FORMAT(f.due_date, '%Y-%m-%d') AS due_date, f.status,
            (f.status = 'open' AND f.due_date < CURDATE()) AS is_overdue
     FROM follow_ups f
     JOIN patients p ON p.id = f.patient_id
     WHERE f.doctor_id = ? AND f.status = ?
     ORDER BY IF(f.status = 'open', f.due_date, NULL), f.completed_at DESC, f.id
     LIMIT ?`,
    [doctorId, status, MAX_LISTED_FOLLOW_UPS]
  );

  return rows.map((row) => ({ ...row, is_overdue: Boolean(row.is_overdue) }));
}

export async function create(doctorId: number, followUp: NewFollowUp): Promise<number> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    `INSERT INTO follow_ups (doctor_id, patient_id, consultation_id, title, category, due_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [doctorId, followUp.patient_id, followUp.consultation_id ?? null, followUp.title, followUp.category, followUp.due_date]
  );

  return result.insertId;
}

export async function updateStatus(id: number, doctorId: number, status: FollowUpStatus): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "UPDATE follow_ups SET status = ?, completed_at = IF(? = 'done', NOW(), NULL) WHERE id = ? AND doctor_id = ?",
    [status, status, id, doctorId]
  );

  return result.affectedRows > 0;
}
