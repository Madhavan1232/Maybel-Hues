import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const createPrismaClient = () => {
  const connectionString =
    process.env.DATABASE_URL ||
    'postgresql://postgres:root@localhost:5432/postgres?schema=public';
  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
};

export const getPrismaClient = (): PrismaClient => {
  if (
    !globalForPrisma.prisma ||
    !(globalForPrisma.prisma as unknown as { pendingSignup?: unknown }).pendingSignup ||
    !(globalForPrisma.prisma as unknown as { enquiry?: unknown }).enquiry
  ) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
};

export const prisma = getPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
