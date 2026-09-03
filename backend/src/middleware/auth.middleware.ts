import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

// Protects a route: requires a valid "Authorization: Bearer <token>"
// header. On success it attaches the decoded user to req.user so later
// middleware/controllers know who is making the request.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required" });
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch {
    // Deliberately vague: don't reveal whether the token was expired,
    // malformed, or tampered with — that detail isn't useful to an
    // attacker-facing error message.
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
