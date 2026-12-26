import { prisma } from "../config/db";

// Never send passwordHash to the client. Every place that returns a
// user to the frontend should go through this function.
export function sanitizeUser(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt: Date | null;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export function findUserById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}

export function createUser(data: { name: string; email: string; passwordHash: string }) {
  return prisma.user.create({ data });
}

export function updateUserName(id: string, name: string) {
  return prisma.user.update({ where: { id }, data: { name } });
}

export function revokeTokens(id: string) {
  return prisma.user.update({ where: { id }, data: { tokenVersion: { increment: 1 } } });
}

export function touchLastLogin(id: string) {
  return prisma.user.update({ where: { id }, data: { lastLoginAt: new Date() } });
}
