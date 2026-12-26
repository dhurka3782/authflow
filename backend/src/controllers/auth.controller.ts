import { Request, Response, NextFunction } from "express";
import * as authService from "../services/auth.service";
import * as userService from "../services/user.service";
import * as resetService from "../services/password-reset.service";
import { AppError } from "../middleware/error.middleware";
import { setSessionCookie, clearSessionCookie } from "../utils/cookie";

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, token } = await authService.register(req.body);
    setSessionCookie(res, token);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { user, token } = await authService.login(req.body);
    setSessionCookie(res, token);
    res.status(200).json({ user });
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

// Bumping tokenVersion invalidates every token issued to this user so far,
// so a copied token stops working too. This logs out all their devices.
export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError(401, "Authentication required");
    await userService.revokeTokens(req.user.id);
    clearSessionCookie(res);
    res.status(200).json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
}

export async function forgotPasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await resetService.requestReset(req.body.email);
    res.status(200).json({ message: "If that email has an account, a reset link is on its way." });
  } catch (err) {
    next(err);
  }
}

export async function resetPasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await resetService.resetPassword(req.body.token, req.body.password);
    res.status(200).json({ message: "Password updated" });
  } catch (err) {
    next(err);
  }
}
