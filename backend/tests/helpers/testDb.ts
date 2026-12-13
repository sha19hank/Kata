import { execSync } from 'node:child_process';
import path from 'node:path';
import { disconnectDatabase, getPrisma, initDatabase } from '../../src/config/prisma';

const testDbPath = path.resolve(__dirname, '../../prisma/test.db');

export async function setupTestDatabase(): Promise<void> {
  process.env.DATABASE_URL = `file:${testDbPath}`;
  process.env.JWT_SECRET = 'test-jwt-secret-for-integration-tests-12345';
  process.env.JWT_EXPIRES_IN = '1h';

  execSync('npx prisma db push --force-reset --skip-generate', {
    cwd: path.resolve(__dirname, '../..'),
    env: { ...process.env, DATABASE_URL: `file:${testDbPath}` },
    stdio: 'pipe',
  });

  await initDatabase();
}

export async function clearTestDatabase(): Promise<void> {
  const prisma = getPrisma();
  await prisma.booking.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();
}

export async function teardownTestDatabase(): Promise<void> {
  await disconnectDatabase();
}
