import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const SESSION_COOKIE = "session";

const options: CookieOptions = {
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.cookieSecure,
  path: "/api",
};

export function setSessionCookie(res: Response, token: string) {
  // Let the cookie expire together with the token inside it.
  const { exp } = jwt.decode(token) as { exp: number };
  res.cookie(SESSION_COOKIE, token, { ...options, expires: new Date(exp * 1000) });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, options);
}
