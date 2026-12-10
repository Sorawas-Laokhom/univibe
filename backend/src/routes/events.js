import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { parseId } from '../lib/http.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { eventInputSchema, listQuerySchema } from '../schemas/event.js';

const router = Router();

const publicEventSelect = {
  id: true,
  title: true,
  description: true,
  startAt: true,
  endAt: true,
  location: true,
  category: true,
  organizerName: true,
  participate: true,
  dressCode: true,
  evLink: true,
  socialMedia: true,
  imageUrl: true,
};

router.get('/', validate(listQuerySchema, 'query'), async (req, res) => {
  const { q, category, from, to, order, page, limit } = req.validated.query;

  const where = { status: 'APPROVED' };
  if (category) where.category = category;
  if (from || to) where.startAt = { gte: from, lte: to };
  if (q) {
    where.OR = ['title', 'description', 'location'].map((field) => ({
      [field]: { contains: q, mode: 'insensitive' },
    }));
  }

  const [data, total] = await prisma.$transaction([
    prisma.event.findMany({
      where,
      select: publicEventSelect,
      orderBy: { startAt: order },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.event.count({ where }),
  ]);

  res.json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
});

router.get('/mine', requireAuth, async (req, res) => {
  const data = await prisma.event.findMany({
    where: { submittedById: req.user.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ data });
});

router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const event = id && (await prisma.event.findFirst({
    where: { id, status: 'APPROVED' },
    select: publicEventSelect,
  }));
  if (!event) return res.status(404).json({ error: 'Event not found' });
  res.json({ event });
});

router.post('/', requireAuth, validate(eventInputSchema), async (req, res) => {
  const event = await prisma.event.create({
    data: { ...req.body, submittedById: req.user.id },
  });
  res.status(201).json({ event });
});

async function findOwnedEvent(req) {
  const id = parseId(req.params.id);
  if (!id) return null;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return null;
  const isOwner = event.submittedById === req.user.id;
  const isAdmin = req.user.role === 'ADMIN';
  return { event, isOwner, isAdmin };
}

router.put('/:id', requireAuth, validate(eventInputSchema), async (req, res) => {
  const found = await findOwnedEvent(req);
  if (!found?.isOwner) return res.status(404).json({ error: 'Event not found' });

  const event = await prisma.event.update({
    where: { id: found.event.id },
    data: { ...req.body, endAt: req.body.endAt ?? null, status: 'PENDING', reviewNote: null },
  });
  res.json({ event });
});

router.delete('/:id', requireAuth, async (req, res) => {
  const found = await findOwnedEvent(req);
  if (!found || !(found.isOwner || found.isAdmin)) {
    return res.status(404).json({ error: 'Event not found' });
  }
  await prisma.event.delete({ where: { id: found.event.id } });
  res.status(204).end();
});

export default router;