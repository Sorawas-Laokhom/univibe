import { z } from 'zod';

const httpUrl = z.url({ protocol: /^https?$/ }).max(500);
const optionalText = (max) => z.string().trim().max(max).optional();
const isoDateTime = z.iso.datetime({ offset: true });
const status = z.enum(['PENDING', 'APPROVED', 'REJECTED']);

export const eventInputSchema = z
  .object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(1).max(5000),
    startAt: isoDateTime,
    endAt: isoDateTime.optional(),
    location: z.string().trim().min(1).max(200),
    category: z.string().trim().min(1).max(50),
    organizerName: z.string().trim().min(1).max(150),
    participate: optionalText(200),
    dressCode: optionalText(100),
    evLink: httpUrl.optional(),
    socialMedia: optionalText(200),
    imageUrl: httpUrl.optional(),
  })
  .refine((e) => !e.endAt || new Date(e.endAt) > new Date(e.startAt), {
    message: 'endAt must be after startAt',
    path: ['endAt'],
  });

const pagination = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
};

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(50).optional(),
  from: isoDateTime.optional(),
  to: isoDateTime.optional(),
  order: z.enum(['asc', 'desc']).default('asc'),
  ...pagination,
});

export const adminListQuerySchema = z.object({
  status: status.default('PENDING'),
  ...pagination,
});

export const reviewSchema = z
  .object({
    status: z.enum(['APPROVED', 'REJECTED']),
    reviewNote: z.string().trim().max(500).optional(),
  })
  .refine((r) => r.status !== 'REJECTED' || r.reviewNote, {
    message: 'reviewNote is required when rejecting',
    path: ['reviewNote'],
  });