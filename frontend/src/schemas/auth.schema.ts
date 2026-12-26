import { z } from "zod";

// Mirrors the backend's rule so the user gets instant feedback. The
// backend still re-validates everything.
export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
