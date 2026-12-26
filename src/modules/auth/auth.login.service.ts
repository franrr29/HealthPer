import { APIError } from "better-auth/api";
import { auth } from "../../config/auth";
import { logger } from "../../config/logger";
import { NotFoundError, UnauthorizedError, ValidationError } from "../../errors";
import type { AuthenticatedDoctor } from "../../types/doctor.types";

interface SessionResult {
  doctor: AuthenticatedDoctor;
  // carries the session cookie that the controller forwards
  headers: Headers;
}

interface LibraryUser {
  id: string;
  name: string;
  email: string;
  role?: unknown;
}

function toDoctor(user: LibraryUser): AuthenticatedDoctor {
  return { id: Number(user.id), name: user.name, email: user.email, role: user.role === "admin" ? "admin" : "doctor" };
}

export async function loginUser(email: string, password: string, requestHeaders: Headers): Promise<SessionResult> {
  try {
    const { headers, response } = await auth.api.signInEmail({
      body: { email, password },
      headers: requestHeaders,
      returnHeaders: true,
    });
    const doctor = toDoctor(response.user);

    logger.info(`Doctor logged successfully | Doctor ID: ${doctor.id}`);

    return { doctor, headers };
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 401) {
      throw new UnauthorizedError("Invalid credentials");
    }
    throw error;
  }
}

export async function loginDemo(requestHeaders: Headers): Promise<SessionResult> {
  try {
    const { headers, response } = await auth.api.signInDemo({ headers: requestHeaders, returnHeaders: true });
    const doctor = toDoctor(response.user);

    logger.info(`Demo user logged successfully | Doctor ID: ${doctor.id}`);

    return { doctor, headers };
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 404) {
      throw new NotFoundError("Demo user not found");
    }
    throw error;
  }
}

export async function logoutSession(requestHeaders: Headers): Promise<Headers> {
  const { headers } = await auth.api.signOut({ headers: requestHeaders, returnHeaders: true });

  return headers;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await auth.api.requestPasswordReset({ body: { email } });
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  try {
    await auth.api.resetPassword({ body: { token, newPassword } });
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 400) {
      throw new ValidationError("This reset link is invalid or has expired");
    }
    throw error;
  }
}

export async function startGoogleSignIn(callbackURL: string, errorCallbackURL: string): Promise<{ url: string; headers: Headers }> {
  const { headers, response } = await auth.api.signInSocial({
    body: { provider: "google", callbackURL, errorCallbackURL, disableRedirect: true },
    returnHeaders: true,
  });

  if (!response.url) {
    throw new UnauthorizedError("Google sign in is not available");
  }

  return { url: response.url, headers };
}
