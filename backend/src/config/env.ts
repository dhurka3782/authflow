import dotenv from "dotenv";

dotenv.config();

// Fail fast: if a required environment variable is missing, the app
// should not start silently with a broken config.
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

// "lax" works when frontend and API are on the same site (including two
// localhost ports). Use "none" only if they're on unrelated domains.
const cookieSameSite = (process.env.COOKIE_SAMESITE ?? "lax") as "lax" | "strict" | "none";

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "1h",
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  cookieSameSite,
  // e.g. smtp://user:pass@smtp.example.com:587
  smtpUrl: process.env.SMTP_URL,
  mailFrom: process.env.MAIL_FROM ?? "AuthFlow <no-reply@authflow.local>",
  // Secure cookies are only sent over HTTPS. Browsers require it for "none".
  cookieSecure:
    cookieSameSite === "none" ||
    (process.env.COOKIE_SECURE ?? String(process.env.NODE_ENV === "production")) === "true",
};
