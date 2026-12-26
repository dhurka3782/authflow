import { createHash, randomBytes } from "crypto";
import { env } from "../config/env";
import { prisma } from "../config/db";
import { AppError } from "../middleware/error.middleware";
import { hashPassword } from "../utils/password";
import { sendPasswordResetEmail } from "../utils/mail";

const LIFETIME_MS = 30 * 60 * 1000;
const RESEND_AFTER_MS = 60 * 1000;

// The token is long and random, so a fast hash is enough to keep a leaked
// database from containing usable links.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Behaves the same to the caller whether or not the account exists.
export async function requestReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) return;

  // Don't let repeated requests flood someone's inbox.
  const issuedAt = user.resetTokenExpiresAt ? user.resetTokenExpiresAt.getTime() - LIFETIME_MS : 0;
  if (Date.now() - issuedAt < RESEND_AFTER_MS) return;

  const token = randomBytes(32).toString("hex");
  await prisma.user.update({
    where: { id: user.id },
    data: { resetTokenHash: hashToken(token), resetTokenExpiresAt: new Date(Date.now() + LIFETIME_MS) },
  });

  // In the fragment, so the token never appears in server or proxy logs.
  const link = `${env.clientOrigin}/reset-password#token=${token}`;
  // Not awaited: response time shouldn't reveal whether mail was sent.
  sendPasswordResetEmail(user.email, link).catch((err) =>
    console.error("Password reset email failed:", err)
  );
}

export async function resetPassword(token: string, password: string) {
  const passwordHash = await hashPassword(password);
  // One conditional update, so a token can't be used twice.
  const { count } = await prisma.user.updateMany({
    where: {
      resetTokenHash: hashToken(token),
      resetTokenExpiresAt: { gt: new Date() },
      isActive: true,
    },
    data: {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      // Ends every existing session.
      tokenVersion: { increment: 1 },
    },
  });
  if (count === 0) throw new AppError(400, "This reset link is invalid or has expired");
}
