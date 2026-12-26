import { betterAuth } from "better-auth";
import { createAuthEndpoint, APIError } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import bcrypt from "bcrypt";
import { env } from "./env";
import { conexionDB } from "./db";
import { logger } from "./logger";
import {
  BCRYPT_ROUNDS,
  DEMO_DOCTOR_EMAIL,
  MIN_PASSWORD_LENGTH,
  RESET_TOKEN_EXPIRES_IN_SECONDS,
  SESSION_EXPIRES_IN_SECONDS,
  SESSION_UPDATE_AGE_SECONDS,
  VERIFICATION_EXPIRES_IN_SECONDS,
} from "./auth.config";
import { sendPasswordResetEmail, sendVerificationEmail } from "../modules/auth/auth.email";

const isProd = env.NODE_ENV === "production";
const TIMESTAMP_FIELDS = { createdAt: "created_at", updatedAt: "updated_at" };

// the demo account is entered without a password; only reachable through our own route
const demoSignIn = {
  id: "demo-sign-in",
  endpoints: {
    signInDemo: createAuthEndpoint("/sign-in/demo", { method: "POST" }, async (ctx) => {
      const found = await ctx.context.internalAdapter.findUserByEmail(DEMO_DOCTOR_EMAIL);

      if (!found) {
        throw new APIError("NOT_FOUND", { message: "Demo user not found" });
      }

      const session = await ctx.context.internalAdapter.createSession(found.user.id);
      await setSessionCookie(ctx, { session, user: found.user });

      return ctx.json({ user: found.user });
    }),
  },
};

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.FRONTEND_URL],
  database: conexionDB,
  telemetry: { enabled: false },
  // library messages can include email addresses
  logger: { level: "error", log: (_level, message) => logger.error(message) },

  advanced: {
    cookiePrefix: "healthper",
    useSecureCookies: isProd,
    // the frontend lives on another site in production
    defaultCookieAttributes: { sameSite: isProd ? "none" : "lax", secure: isProd },
    database: { generateId: "serial" },
  },

  user: {
    modelName: "doctors",
    fields: { emailVerified: "email_verified", ...TIMESTAMP_FIELDS },
    additionalFields: { role: { type: "string", input: false, defaultValue: "doctor" } },
  },
  session: {
    modelName: "auth_sessions",
    fields: { userId: "user_id", expiresAt: "expires_at", ipAddress: "ip_address", userAgent: "user_agent", ...TIMESTAMP_FIELDS },
    expiresIn: SESSION_EXPIRES_IN_SECONDS,
    updateAge: SESSION_UPDATE_AGE_SECONDS,
  },
  account: {
    modelName: "auth_accounts",
    fields: {
      userId: "user_id",
      accountId: "account_id",
      providerId: "provider_id",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      idToken: "id_token",
      accessTokenExpiresAt: "access_token_expires_at",
      refreshTokenExpiresAt: "refresh_token_expires_at",
      ...TIMESTAMP_FIELDS,
    },
  },
  verification: {
    modelName: "auth_verifications",
    fields: { expiresAt: "expires_at", ...TIMESTAMP_FIELDS },
  },

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    password: {
      hash: (password) => bcrypt.hash(password, BCRYPT_ROUNDS),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
    resetPasswordTokenExpiresIn: RESET_TOKEN_EXPIRES_IN_SECONDS,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => sendPasswordResetEmail(user.email, token),
  },
  emailVerification: {
    sendOnSignUp: true,
    expiresIn: VERIFICATION_EXPIRES_IN_SECONDS,
    sendVerificationEmail: async ({ user, url }) => sendVerificationEmail(user.email, url),
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      disableSignUp: !env.ALLOW_REGISTER,
    },
  },

  plugins: [demoSignIn],
});
