import bcrypt from "bcrypt";

// Cost factor for bcrypt's hashing algorithm. Higher = slower to brute
// force, but slower to hash on every request. 12 is a common default
// that is deliberately slow for attackers but still fast for one login.
const SALT_ROUNDS = 12;

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function comparePassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}
