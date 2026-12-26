import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { conexionDB, withTransaction } from "../../config/db";
import type {
  Consultation,
  ConsultationForEmail,
  ConsultationForSigning,
  ConsultationListItem,
  ConsultationStatus,
  CreateConsultationDTO,
  SignedConsultationResult,
  UpdateConsultationDTO,
} from "../../types/consultation.types";
import type { ConsultationListQuery } from "../../schemas/schema.pagination";

type ConsultationRow = Consultation & RowDataPacket;
type ConsultationForSigningRow = ConsultationForSigning & RowDataPacket;
type ConsultationForEmailRow = ConsultationForEmail & RowDataPacket;
type ConsultationListRow = ConsultationListItem & RowDataPacket;
type SignedConsultationRow = SignedConsultationResult & RowDataPacket;
type ConsultationStatusRow = { status: ConsultationStatus } & RowDataPacket;

const UPDATABLE_COLUMNS = [
  "transcript",
  "edited_summary",
  "status",
] as const satisfies readonly (keyof UpdateConsultationDTO)[];

// every write below also refuses signed rows, so a concurrent signature can't be overwritten

export async function create(
  data: CreateConsultationDTO,
  doctorId: number
): Promise<number> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    `INSERT INTO consultations (patient_id, doctor_id, transcript, status)
     VALUES (?, ?, ?, 'draft')`,
    [data.patient_id, doctorId, data.transcript ?? null]
  );

  return result.insertId;
}

export async function findEmptyDraftId(patientId: number, doctorId: number): Promise<number | null> {
  const [rows] = await conexionDB.query<ConsultationRow[]>(
    `SELECT id FROM consultations
     WHERE patient_id = ? AND doctor_id = ? AND status = 'draft'
       AND COALESCE(TRIM(transcript), '') = '' AND ai_summary IS NULL AND edited_summary IS NULL
     ORDER BY id DESC
     LIMIT 1`,
    [patientId, doctorId]
  );

  return rows[0]?.id ?? null;
}

export async function getByIdAndDoctorId(
  consultationId: number,
  doctorId: number
): Promise<Consultation | null> {
  const [rows] = await conexionDB.query<ConsultationRow[]>(
    "SELECT * FROM consultations WHERE id = ? AND doctor_id = ?",
    [consultationId, doctorId]
  );

  return rows[0] ?? null;
}

export async function getStatusById(
  consultationId: number,
  doctorId: number
): Promise<ConsultationStatus | null> {
  const [rows] = await conexionDB.query<ConsultationStatusRow[]>(
    "SELECT status FROM consultations WHERE id = ? AND doctor_id = ?",
    [consultationId, doctorId]
  );

  return rows[0]?.status ?? null;
}

// transcripts and full summaries stay out of list rows on purpose
export async function list(
  doctorId: number,
  { cursor, limit, status }: ConsultationListQuery,
  patientId?: number
): Promise<ConsultationListItem[]> {
  const isOldestFirst = status === "pending";
  const conditions = ["c.doctor_id = ?"];
  const values: (number | string)[] = [doctorId];

  if (patientId !== undefined) {
    conditions.push("c.patient_id = ?");
    values.push(patientId);
  }

  if (status === "pending") {
    conditions.push("c.status != 'signed'");
  } else if (status) {
    conditions.push("c.status = ?");
    values.push(status);
  }

  if (cursor !== undefined) {
    conditions.push(
      `(c.created_at, c.id) ${isOldestFirst ? ">" : "<"} (SELECT created_at, id FROM consultations WHERE id = ? AND doctor_id = ?)`
    );
    values.push(cursor, doctorId);
  }

  const direction = isOldestFirst ? "ASC" : "DESC";

  const [rows] = await conexionDB.query<ConsultationListRow[]>(
    `SELECT c.id, c.patient_id, p.name AS patient_name, c.status, c.created_at,
            TIMESTAMPDIFF(HOUR, c.created_at, NOW()) AS hours_pending,
            NULLIF(COALESCE(
              JSON_UNQUOTE(JSON_EXTRACT(COALESCE(c.edited_summary, c.ai_summary), '$.diagnosis')),
              JSON_UNQUOTE(JSON_EXTRACT(COALESCE(c.edited_summary, c.ai_summary), '$.chief_complaint'))
            ), 'null') AS headline
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     WHERE ${conditions.join(" AND ")}
     ORDER BY c.created_at ${direction}, c.id ${direction}
     LIMIT ?`,
    [...values, limit + 1]
  );

  return rows;
}

export async function updateFields(
  consultationId: number,
  doctorId: number,
  data: UpdateConsultationDTO
): Promise<boolean> {
  const columns = UPDATABLE_COLUMNS.filter((column) => column in data);

  if (columns.length === 0) {
    return false;
  }

  const setClause = columns.map((column) => `${column} = ?`).join(", ");
  const values = columns.map((column) => data[column]);

  const [result] = await conexionDB.query<ResultSetHeader>(
    `UPDATE consultations SET ${setClause} WHERE id = ? AND doctor_id = ? AND status != 'signed'`,
    [...values, consultationId, doctorId]
  );

  return result.affectedRows > 0;
}

export async function appendTranscript(
  consultationId: number,
  doctorId: number,
  text: string
): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    `UPDATE consultations
     SET transcript = CONCAT(COALESCE(transcript, ''), ' ', ?)
     WHERE id = ? AND doctor_id = ? AND status != 'signed'`,
    [text, consultationId, doctorId]
  );

  return result.affectedRows > 0;
}

// storing a summary moves the consultation into review
export async function updateAiSummary(
  consultationId: number,
  doctorId: number,
  summary: string
): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "UPDATE consultations SET ai_summary = ?, status = 'reviewed' WHERE id = ? AND doctor_id = ? AND status != 'signed'",
    [summary, consultationId, doctorId]
  );

  return result.affectedRows > 0;
}

export async function updateEditedSummary(
  consultationId: number,
  doctorId: number,
  summary: string
): Promise<boolean> {
  const [result] = await conexionDB.query<ResultSetHeader>(
    "UPDATE consultations SET edited_summary = ? WHERE id = ? AND doctor_id = ? AND status != 'signed'",
    [summary, consultationId, doctorId]
  );

  return result.affectedRows > 0;
}

export async function getForSigning(
  consultationId: number,
  doctorId: number
): Promise<ConsultationForSigning | null> {
  const [rows] = await conexionDB.query<ConsultationForSigningRow[]>(
    `SELECT id, ai_summary, edited_summary, patient_id, status, transcript
     FROM consultations
     WHERE id = ? AND doctor_id = ?`,
    [consultationId, doctorId]
  );

  return rows[0] ?? null;
}

export async function sign(
  consultationId: number,
  doctorId: number,
  connection?: PoolConnection
): Promise<boolean> {
  const [result] = await (connection ?? conexionDB).query<ResultSetHeader>(
    "UPDATE consultations SET status = 'signed', signed_at = NOW() WHERE id = ? AND doctor_id = ? AND status != 'signed'",
    [consultationId, doctorId]
  );

  return result.affectedRows > 0;
}

// read back from mysql so the timestamp comes from the db clock, not node's
export async function getSignedAt(
  consultationId: number,
  doctorId: number,
  connection?: PoolConnection
): Promise<SignedConsultationResult | null> {
  const [rows] = await (connection ?? conexionDB).query<SignedConsultationRow[]>(
    "SELECT signed_at FROM consultations WHERE id = ? AND doctor_id = ?",
    [consultationId, doctorId]
  );

  return rows[0] ?? null;
}

// the signature and everything derived from it commit together or not at all;
// returns null when the consultation was already signed or doesn't belong to the doctor
export async function signWithTransaction(
  consultationId: number,
  doctorId: number,
  saveDerivedData: (connection: PoolConnection) => Promise<void>
): Promise<SignedConsultationResult | null> {
  return withTransaction(async (connection) => {
    const isSigned = await sign(consultationId, doctorId, connection);

    if (!isSigned) {
      return null;
    }

    await saveDerivedData(connection);

    return getSignedAt(consultationId, doctorId, connection);
  });
}

export async function getForEmail(
  consultationId: number,
  doctorId: number
): Promise<ConsultationForEmail | null> {
  const [rows] = await conexionDB.query<ConsultationForEmailRow[]>(
    `SELECT c.ai_summary, c.edited_summary, c.status,
            p.name AS patient_name,
            p.email AS patient_email,
            d.name AS doctor_name
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     JOIN doctors d ON c.doctor_id = d.id
     WHERE c.id = ? AND c.doctor_id = ?`,
    [consultationId, doctorId]
  );

  return rows[0] ?? null;
}
