import nodemailer from "nodemailer";
import { env } from "../config/env";

const transport = env.smtpUrl ? nodemailer.createTransport(env.smtpUrl) : null;

export async function sendPasswordResetEmail(to: string, link: string) {
  if (!transport) {
    // Local development convenience. A reset link is a credential, so it
    // is never written to production logs.
    if (env.nodeEnv === "production") {
      console.error("SMTP_URL is not set; password reset email was not sent.");
    } else {
      console.log(`Password reset link for ${to}: ${link}`);
    }
    return;
  }

  await transport.sendMail({
    from: env.mailFrom,
    to,
    subject: "Reset your AuthFlow password",
    text: `Use this link to choose a new password. It works once and expires in 30 minutes.\n\n${link}\n\nIf you didn't ask for this, you can ignore this email.`,
  });
}
