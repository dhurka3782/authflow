import { AppError } from "../middleware/error.middleware";
import { hashPassword, comparePassword } from "../utils/password";
import { signToken } from "../utils/jwt";
import * as userService from "./user.service";
import type { RegisterInput, LoginInput } from "../schemas/auth.schema";

export async function register(input: RegisterInput) {
  const existing = await userService.findUserByEmail(input.email);
  if (existing) {
    // 409 Conflict: the request is well-formed but conflicts with
    // existing server state (an account already uses this email).
    throw new AppError(409, "An account with this email already exists");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await userService.createUser({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  return { user: userService.sanitizeUser(user), token };
}

export async function login(input: LoginInput) {
  const user = await userService.findUserByEmail(input.email);

  // Same error message whether the email doesn't exist or the password
  // is wrong. Distinguishing the two would let an attacker enumerate
  // which emails have accounts.
  const invalidCredentials = () => new AppError(401, "Invalid email or password");

  if (!user) throw invalidCredentials();
  if (!user.isActive) throw new AppError(403, "This account has been deactivated");

  const validPassword = await comparePassword(input.password, user.passwordHash);
  if (!validPassword) throw invalidCredentials();

  const updated = await userService.touchLastLogin(user.id);
  const token = signToken({ id: user.id, email: user.email, role: user.role });
  return { user: userService.sanitizeUser(updated), token };
}
