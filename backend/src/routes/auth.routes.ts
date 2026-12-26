import { Router } from "express";
import rateLimit from "express-rate-limit";
import { registerHandler, loginHandler, meHandler, logoutHandler, forgotPasswordHandler, resetPasswordHandler } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { requireAuth } from "../middleware/auth.middleware";
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "../schemas/auth.schema";

const router = Router();

// Slows down password guessing: 10 failed attempts per IP per 15 minutes.
// Successful logins don't count.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again in 15 minutes." },
});

// Limits account creation and probing for which emails are registered.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-up attempts. Try again in an hour." },
});

router.post("/register", registerLimiter, validate(registerSchema), registerHandler);
router.post("/login", loginLimiter, validate(loginSchema), loginHandler);
const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many password reset attempts. Try again in an hour." },
});

router.post("/forgot-password", resetLimiter, validate(forgotPasswordSchema), forgotPasswordHandler);
router.post("/reset-password", resetLimiter, validate(resetPasswordSchema), resetPasswordHandler);
router.get("/me", requireAuth, meHandler);
router.post("/logout", requireAuth, logoutHandler);

export default router;
