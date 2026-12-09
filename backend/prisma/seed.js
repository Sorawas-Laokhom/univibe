import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !password || password.length < 8) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars)');
}

const admin = await prisma.user.upsert({
  where: { email },
  update: { role: 'ADMIN' },
  create: { email, name: 'Admin', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
});

console.log(`Admin ready: ${admin.email}`);
await prisma.$disconnect();