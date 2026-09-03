import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import * as userService from "../services/user.service";
import { AppError } from "../middleware/error.middleware";

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

// GET /auth/me — returns the currently authenticated user. Used by the
// frontend on page load to check "is there a valid session?".
export async function meHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    const user = await userService.findUserById(req.user.id);
    if (!user) throw new AppError(404, "User not found");
    res.status(200).json({ user: userService.sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

// Logout is stateless here: JWTs are not stored server-side, so
// "logging out" just means the client discards its token. This
// endpoint exists mainly for a clean API shape and a place to add
// token blacklisting later if needed.
export function logoutHandler(_req: Request, res: Response) {
  res.status(200).json({ message: "Logged out" });
}
