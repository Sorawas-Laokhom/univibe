import bcrypt from 'bcryptjs';
import request from 'supertest';
import app from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

export const api = () => request(app);

export const auth = (token) => ({ authorization: `Bearer ${token}` });

export async function resetDb() {
  await prisma.$executeRaw`TRUNCATE TABLE "Event", "User" RESTART IDENTITY CASCADE`;
}

export async function createUser({ email, password = 'password123', role = 'ORGANIZER', name = 'Test User' }) {
  await prisma.user.create({
    data: { email, name, role, passwordHash: await bcrypt.hash(password, 4) },
  });
  const res = await api().post('/auth/login').send({ email, password });
  return res.body.token;
}

export const validEvent = (overrides = {}) => ({
  title: 'KKU Hackathon 2026',
  description: 'แข่งเขียนโปรแกรม 24 ชั่วโมง',
  startAt: '2026-12-20T09:00:00+07:00',
  endAt: '2026-12-21T09:00:00+07:00',
  location: 'EN Building',
  category: 'Tech',
  organizerName: 'CPE Club',
  evLink: 'https://example.com',
  ...overrides,
});