// Rules for a new password. Returns true or the message to show.
export function checkNewPassword(v: string): true | string {
  if (!v) return "Please enter your password";
  if (v.length < 8) return "Password must be at least 8 characters";
  // bcrypt ignores everything past 72 bytes, not 72 characters.
  if (new TextEncoder().encode(v).length > 72) return "Password is too long";
  return (/[A-Za-z]/.test(v) && /\d/.test(v)) || "Use letters and numbers for a stronger password";
}

export const EMAIL_PATTERN = /^[\w.+'-]+@([\w-]+\.)+[\w-]{2,}$/i;
