import { PrismaClient } from "@prisma/client";

// Reuse a single PrismaClient instance across the app instead of creating
// a new one per request. Each PrismaClient manages its own connection
// pool, so creating many of them exhausts database connections.
export const prisma = new PrismaClient();
