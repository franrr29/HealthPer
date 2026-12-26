import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { conexionDB } from "../../config/db";
import { parseJsonArray } from "../../utils/json";
import type {
  CreatePatientDTO,
  ParsedPatientMemory,
  Patient,
  PatientFollowUp,
  PatientMemoryRecord,
  UpdatePatientDTO,
} from "../../types/patient.types";
import type { PatientListQuery } from "../../schemas/schema.pagination";

type PatientRow = Patient & RowDataPacket;
type PatientMemoryRow = PatientMemoryRecord & RowDataPacket;
type PatientFollowUpRow = PatientFollowUp & RowDataPacket;

const UPDATABLE_COLUMNS = [
  "name",
  "birth_date",
  "gender",
  "national_id",
  "email",
  "phone",
] as const satisfies readonly (keyof UpdatePatientDTO)[];


export async function getAll(
  doctorId: number,
  { cursor, limit, search }: PatientListQuery
): Promise<Patient[]> {
  const conditions = ["doctor_id = ?"];
  const values: (number | string)[] = [doctorId];

  if (search) {
    // wildcards typed by the user are matched literally
    const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    conditions.push("(name LIKE ? OR national_id LIKE ?)");
    values.push(pattern, pattern);
  }

  if (cursor !== undefined) {
    conditions.push("(name, id) > (SELECT name, id FROM patients WHERE id = ? AND doctor_id = ?)");
    values.push(cursor, doctorId);
  }

  const [rows] = await conexionDB.query<PatientRow[]>(
    `SELECT * FROM patients WHERE ${conditions.join(" AND ")} ORDER BY name, id LIMIT ?`,
    [...values, limit + 1]
  );

  return rows;
}

export async function getByIdAndDoctorId(
  patientId: number,
  doctorId: number
): Promise<Patient | null> {
  const [rows] = await conexionDB.query<PatientRow[]>(
    "SELECT * FROM patients WHERE id = ? AND doctor_id = ?",
    [patientId, doctorId]
  );

  return rows[0] ?? null;
}

export async function lockById(patientId: number, connection: PoolConnection): Promise<void> {
  await connection.query("SELECT id FROM patients WHERE id = ? FOR UPDATE", [patientId]);
}

export async function create(
  data: CreatePatientDTO,
  doctorId: number
): Promise<number> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    `INSERT INTO patients (name, birth_date, gender, national_id, email, phone, doctor_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.name, data.birth_date, data.gender, data.national_id, data.email, data.phone, doctorId]
  );

  return result.insertId;
}

export async function update(
  patientId: number,
  doctorId: number,
  data: UpdatePatientDTO
): Promise<boolean> {
  const columns = UPDATABLE_COLUMNS.filter((column) => column in data);

  if (columns.length === 0) {
    return false;
  }

  const setClause = columns.map((column) => `${column} = ?`).join(", ");
  const values = columns.map((column) => data[column]);

  const [result] = await conexionDB.query<ResultSetHeader>(
    `UPDATE patients
     SET ${setClause}
     WHERE id = ? AND doctor_id = ?`,
    [...values, patientId, doctorId]
  );

  return result.affectedRows > 0;
}

export async function remove(
  patientId: number,
  doctorId: number
): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "DELETE FROM patients WHERE id = ? AND doctor_id = ?",
    [patientId, doctorId]
  );

  return result.affectedRows > 0;
}

// patient_memory has no doctor_id, so the join enforces ownership
export async function getMemoryByPatientIdAndDoctorId(
  patientId: number,
  doctorId: number
): Promise<ParsedPatientMemory | null> {
  const [rows] = await conexionDB.query<PatientMemoryRow[]>(
    `SELECT pm.*
     FROM patient_memory pm
     JOIN patients p ON pm.patient_id = p.id
     WHERE pm.patient_id = ? AND p.doctor_id = ?`,
    [patientId, doctorId]
  );

  const row = rows[0];

  if (!row) {
    return null;
  }

  return {
    ...row,
    chronic_diseases: parseJsonArray(row.chronic_diseases),
    allergies: parseJsonArray(row.allergies),
    medications: parseJsonArray(row.medications),
    recurrent_symptoms: parseJsonArray(row.recurrent_symptoms),
  };
}

export async function getFollowUps(
  doctorId: number,
  afterDays: number,
  limit: number
): Promise<PatientFollowUp[]> {
  const [rows] = await conexionDB.query<PatientFollowUpRow[]>(
    `SELECT patient_id AS id, name, created_at AS last_consultation,
            DATEDIFF(CURDATE(), created_at) AS days_since_last_visit, follow_up
     FROM (
        SELECT c.patient_id, p.name, c.created_at,
               NULLIF(JSON_UNQUOTE(JSON_EXTRACT(COALESCE(c.edited_summary, c.ai_summary), '$.follow_up')), 'null') AS follow_up,
               ROW_NUMBER() OVER (PARTITION BY c.patient_id ORDER BY c.created_at DESC, c.id DESC) AS rn
        FROM consultations c
        JOIN patients p ON c.patient_id = p.id
        WHERE p.doctor_id = ?
     ) latest
     WHERE rn = 1 AND created_at < NOW() - INTERVAL ? DAY
     ORDER BY created_at ASC
     LIMIT ?`,
    [doctorId, afterDays, limit]
  );

  return rows;
}
