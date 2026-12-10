import { describe, it, expect, beforeEach } from 'vitest';
import { api, auth, createUser, validEvent } from './helpers.js';

let org;
let other;
let admin;

beforeEach(async () => {
  org = await createUser({ email: 'org@test.com' });
  other = await createUser({ email: 'other@test.com' });
  admin = await createUser({ email: 'admin@test.com', role: 'ADMIN' });
});

const createEvent = (token = org, body = validEvent()) =>
  api().post('/events').set(auth(token)).send(body);

const review = (id, body) =>
  api().patch(`/admin/events/${id}/review`).set(auth(admin)).send(body);

async function createApproved(overrides) {
  const { body } = await createEvent(org, validEvent(overrides));
  await review(body.event.id, { status: 'APPROVED' });
  return body.event.id;
}

describe('POST /events', () => {
  it('always starts as PENDING, ignoring a client-sent status', async () => {
    const res = await createEvent(org, validEvent({ status: 'APPROVED' }));
    expect(res.status).toBe(201);
    expect(res.body.event.status).toBe('PENDING');
  });

  it('requires authentication', async () => {
    const res = await api().post('/events').send(validEvent());
    expect(res.status).toBe(401);
  });

  it.each([
    ['a javascript: link', { evLink: 'javascript:alert(1)' }, 'evLink'],
    ['endAt before startAt', { endAt: '2026-12-19T09:00:00+07:00' }, 'endAt'],
    ['a date without timezone', { startAt: '2026-12-20' }, 'startAt'],
  ])('rejects %s', async (_name, override, path) => {
    const res = await createEvent(org, validEvent(override));
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.path)).toContain(path);
  });
});

describe('admin review', () => {
  it('is forbidden for organizers', async () => {
    const res = await api().get('/admin/events').set(auth(org));
    expect(res.status).toBe(403);
  });

  it('requires a note when rejecting', async () => {
    const { body } = await createEvent();
    const res = await review(body.event.id, { status: 'REJECTED' });
    expect(res.status).toBe(400);
  });

  it('approves once and refuses a second review', async () => {
    const { body } = await createEvent();
    expect((await review(body.event.id, { status: 'APPROVED' })).status).toBe(200);
    expect((await review(body.event.id, { status: 'REJECTED', reviewNote: 'late' })).status).toBe(409);
  });

  it('returns 404 for an event that does not exist', async () => {
    const res = await review(999, { status: 'APPROVED' });
    expect(res.status).toBe(404);
  });
});

describe('GET /events (public)', () => {
  it('lists only approved events and hides internal fields', async () => {
    const pending = await createEvent(org, validEvent({ title: 'Still pending' }));
    await createApproved({ title: 'Approved one' });

    const res = await api().get('/events');
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].title).toBe('Approved one');
    expect(res.body.data[0]).not.toHaveProperty('status');
    expect(res.body.data[0]).not.toHaveProperty('submittedById');

    const hidden = await api().get(`/events/${pending.body.event.id}`);
    expect(hidden.status).toBe(404);
  });

  it('searches Thai and English text case-insensitively', async () => {
    await createApproved();
    const search = async (q) => (await api().get('/events').query({ q })).body.total;
    expect(await search('เขียนโปรแกรม')).toBe(1);
    expect(await search('hackATHON')).toBe(1);
    expect(await search('ไม่มีแน่นอน')).toBe(0);
  });

  it('caps the page size', async () => {
    const res = await api().get('/events').query({ limit: 1000 });
    expect(res.status).toBe(400);
  });

  it.each(['abc', '0', '99999999999'])('returns 404 for id %s', async (id) => {
    const res = await api().get(`/events/${id}`);
    expect(res.status).toBe(404);
  });

    it('lists past events newest first when asked', async () => {
    await createApproved({ title: 'Older', startAt: '2026-01-10T09:00:00+07:00', endAt: undefined });
    await createApproved({ title: 'Newer', startAt: '2026-02-10T09:00:00+07:00', endAt: undefined });

    const res = await api().get('/events').query({ to: '2026-03-01T00:00:00+07:00', order: 'desc' });
    expect(res.body.data.map((e) => e.title)).toEqual(['Newer', 'Older']);
  });

  it('rejects an unknown sort order', async () => {
    const res = await api().get('/events').query({ order: 'sideways' });
    expect(res.status).toBe(400);
  });
});

describe('ownership', () => {
  it('hides other organizers\' events from update and delete', async () => {
    const id = await createApproved();
    const put = await api().put(`/events/${id}`).set(auth(other)).send(validEvent());
    const del = await api().delete(`/events/${id}`).set(auth(other));
    expect(put.status).toBe(404);
    expect(del.status).toBe(404);
  });

  it('sends an edited approved event back to review', async () => {
    const id = await createApproved();
    const res = await api().put(`/events/${id}`).set(auth(org)).send(validEvent({ title: 'Changed title' }));
    expect(res.body.event.status).toBe('PENDING');
    expect((await api().get('/events')).body.total).toBe(0);
  });

  it('lets an admin delete any event', async () => {
    const id = await createApproved();
    const res = await api().delete(`/events/${id}`).set(auth(admin));
    expect(res.status).toBe(204);
  });
});