import { existsSync } from 'node:fs';
import { beforeEach, afterAll } from 'vitest';

if (existsSync('.env.test')) {
  process.loadEnvFile('.env.test');
}

if (!process.env.DATABASE_URL?.includes('_test')) {
  throw new Error('Refusing to run tests: DATABASE_URL must point to a *_test database');
}

const { resetDb } = await import('./helpers.js');
const { prisma } = await import('../src/lib/prisma.js');

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());