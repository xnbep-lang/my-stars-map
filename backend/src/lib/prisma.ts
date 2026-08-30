import { PrismaClient } from '@prisma/client';

// A single shared instance — creating a new PrismaClient per request
// exhausts the database's connection pool almost immediately.
export const prisma = new PrismaClient();
