import nodemailer, { type Transporter } from "nodemailer";

/**
 * Gmail SMTP helper.
 *
 * Credentials are read from the EMAIL_USER / EMAIL_PASS environment variables.
 * `EMAIL_PASS` must be a Gmail *App Password* (16 chars, no spaces), NOT the
 * account's regular password — Google rejects the latter with SMTPAuthError.
 *
 * A single transporter is reused across calls (Nodemailer pools connections).
 */

const FROM_ADDRESS = "kashyappatel326@gmail.com";
const FROM_LABEL = "The Tech Stories <kashyappatel326@gmail.com>";

let _transporter: Transporter | null = null;

/**
 * True only when both EMAIL_USER and EMAIL_PASS are present and non-empty.
 * Use this to decide whether to attempt delivery or just preview digests.
 */
export function isEmailConfigured(): boolean {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();
  return Boolean(user && pass && user.length > 0 && pass.length > 0);
}

function getTransporter(): Transporter {
  if (_transporter) return _transporter;

  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();

  if (!user || !pass) {
    throw new Error(
      "Email credentials are not configured. Set EMAIL_USER and EMAIL_PASS " +
        "(use a Gmail App Password, not your account password) in your environment."
    );
  }

  _transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  return _transporter;
}

export interface SendEmailArgs {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}

export interface SendEmailResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send a single email. Throws a clear Error if credentials are missing;
 * resolves with `{ ok, messageId }` on success.
 *
 * Errors during delivery are *re-thrown* by default so callers can decide.
 * If you want soft-failure, wrap the call in try/catch at the call site.
 */
export async function sendEmail(args: SendEmailArgs): Promise<SendEmailResult> {
  const transporter = getTransporter();

  const info = await transporter.sendMail({
    from: FROM_LABEL,
    to: args.to,
    subject: args.subject,
    html: args.html,
    text: args.text,
  });

  return { ok: true, messageId: info.messageId };
}

export { FROM_ADDRESS };
