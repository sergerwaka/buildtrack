import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

import { env } from './env';
import { PrismaClient } from '../generated/prisma/client';

const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: process.env.NODE_ENV === 'test' ? 1 : 10,
});
const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      env.NODE_ENV === 'development'
        ? ['query', 'warn', 'error']
        : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
