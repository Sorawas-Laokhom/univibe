import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { parseId } from '../lib/http.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { adminListQuerySchema, reviewSchema } from '../schemas/event.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/events', validate(adminListQuerySchema, 'query'), async (req, res) => {
  const { status, page, limit } = req.validated.query;
  const where = { status };
  const [data, total] = await prisma.$transaction([
    prisma.event.findMany({
      where,
      include: { submittedBy: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.event.count({ where }),
  ]);
  res.json({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
});

router.patch('/events/:id/review', validate(reviewSchema), async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Event not found' });

  const { status, reviewNote } = req.body;
  const result = await prisma.event.updateMany({
    where: { id, status: 'PENDING' },
    data: { status, reviewNote: reviewNote ?? null },
  });

  if (result.count === 0) {
    const exists = await prisma.event.findUnique({ where: { id }, select: { id: true } });
    return exists
      ? res.status(409).json({ error: 'Event is not pending review' })
      : res.status(404).json({ error: 'Event not found' });
  }

  const event = await prisma.event.findUnique({ where: { id } });
  res.json({ event });
});

export default router;