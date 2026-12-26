import { auth } from "../../config/auth";
import { ConflictError } from "../../errors";
import { logger } from "../../config/logger";
import * as authRepository from "./auth.repository";

async function registerDoc(name: string, email: string, password: string): Promise<{ insertId: number }> {
  // the library answers a duplicate sign up with a fake success, so it is checked here
  if (await authRepository.existsByEmail(email)) {
    throw new ConflictError("Doctor already exists");
  }

  const { user } = await auth.api.signUpEmail({ body: { name, email, password } });
  const insertId = Number(user.id);

  logger.info(`Doctor registered successfully | Doctor ID: ${insertId}`);

  return { insertId };
}

export default registerDoc;
