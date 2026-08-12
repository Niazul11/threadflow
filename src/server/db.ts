import { PrismaClient } from '@prisma/client';

if (!process.env.DATABASE_URL) {
  console.warn('DATABASE_URL is not set in environment variables.');
}

export const prisma = new PrismaClient();
