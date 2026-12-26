import { RowDataPacket } from "mysql2/promise";
import { conexionDB } from "../../config/db";

export async function existsByEmail(email: string): Promise<boolean> {
  const [rows] = await conexionDB.query<RowDataPacket[]>("SELECT 1 FROM doctors WHERE email = ?", [email]);

  return rows.length > 0;
}
