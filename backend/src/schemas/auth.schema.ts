import { z } from "zod";

// Rules for a new password; the frontend checks the same ones. Not used at
// login, so existing accounts can still sign in.
const newPassword = z
  .string()
  .min(8, "Password must be at least 8 characters")
  // bcrypt ignores everything past 72 bytes, not 72 characters.
  .refine((v) => Buffer.byteLength(v) <= 72, "Password is too long")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use letters and numbers for a stronger password");

// Every field has a specific rule so bad input is rejected with a clear
// message instead of causing a confusing database error later.
export const registerSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
    password: newPassword,
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name is too long"),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>["body"];

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Token is required").max(200),
    password: registerSchema.shape.body.shape.password,
  }),
});
