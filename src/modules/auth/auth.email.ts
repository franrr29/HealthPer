import { resend } from "../../config/resend";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { escapeHtml } from "../../utils/escapeHtml";

async function deliver(to: string, subject: string, text: string, url: string): Promise<void> {
  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    html: `<p>${escapeHtml(text)}</p><p><a href="${escapeHtml(url)}">${escapeHtml(subject)}</a></p>`,
  });

  if (error) {
    // only the error code: resend messages can quote the recipient address
    logger.error(`Auth email could not be sent (${error.name})`);
  }
}

// not awaited: the response time must not reveal whether the account exists
function sendInBackground(to: string, subject: string, text: string, url: string): void {
  deliver(to, subject, text, url).catch(() => logger.error("Auth email could not be sent"));
}

export function sendPasswordResetEmail(to: string, token: string): void {
  const url = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

  sendInBackground(to, "Reset your password", "Use this link to choose a new HealthPer password. It expires in one hour.", url);
}

export function sendVerificationEmail(to: string, url: string): void {
  sendInBackground(to, "Verify your email", "Confirm that this address belongs to your HealthPer account.", url);
}
