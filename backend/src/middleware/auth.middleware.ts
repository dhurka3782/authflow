import { Request, Response, NextFunction } from "express";
import { verifyToken, JwtPayload } from "../utils/jwt";
import { SESSION_COOKIE } from "../utils/cookie";
import { findUserById } from "../services/user.service";

// Protects a route: requires a valid session cookie belonging to a user who
// is still active and hasn't logged out since the token was issued.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token: string | undefined = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  // Deliberately vague: don't reveal why a token was refused.
  const reject = () => res.status(401).json({ error: "Invalid or expired token" });

  let payload: JwtPayload;
  try {
    payload = verifyToken(token);
  } catch {
    return reject();
  }

  try {
    const user = await findUserById(payload.id);
    if (!user || !user.isActive || user.tokenVersion !== payload.ver) return reject();
    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}
