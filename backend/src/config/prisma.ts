import { PrismaClient } from '@prisma/client';

let prismaInstance: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
}

export async function initDatabase(): Promise<void> {
  const client = getPrisma();
  await client.$connect();
  if ((process.env.DATABASE_URL || '').startsWith('file:')) {
    await client.$queryRawUnsafe('PRAGMA journal_mode = WAL;');
    await client.$queryRawUnsafe('PRAGMA busy_timeout = 5000;');
    await client.$queryRawUnsafe('PRAGMA foreign_keys = ON;');
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}
