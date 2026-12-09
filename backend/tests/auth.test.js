import { describe, it, expect } from 'vitest';
import { api, auth } from './helpers.js';

const newUser = { email: 'Org@Test.com', password: 'password123', name: 'Org' };

describe('POST /auth/register', () => {
  it('creates an ORGANIZER even when the client asks for ADMIN', async () => {
    const res = await api().post('/auth/register').send({ ...newUser, role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ email: 'org@test.com', role: 'ORGANIZER' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('rejects a duplicate email regardless of letter case', async () => {
    await api().post('/auth/register').send(newUser);
    const res = await api().post('/auth/register').send({ ...newUser, email: 'org@test.com' });
    expect(res.status).toBe(409);
  });

  it('reports every invalid field at once', async () => {
    const res = await api().post('/auth/register').send({ email: 'not-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.details.map((d) => d.path)).toEqual(
      expect.arrayContaining(['email', 'password', 'name']),
    );
  });
});

describe('POST /auth/login', () => {
  it('gives the same answer for a wrong password and an unknown email', async () => {
    await api().post('/auth/register').send(newUser);
    const wrongPassword = await api().post('/auth/login').send({ email: 'org@test.com', password: 'wrongpass' });
    const unknownEmail = await api().post('/auth/login').send({ email: 'nobody@test.com', password: 'wrongpass' });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });
});

describe('GET /auth/me', () => {
  it('requires a valid token', async () => {
    const { body } = await api().post('/auth/register').send(newUser);
    const lastChar = body.token.at(-1);
    const tampered = body.token.slice(0, -1) + (lastChar === 'a' ? 'b' : 'a');

    expect((await api().get('/auth/me')).status).toBe(401);
    expect((await api().get('/auth/me').set(auth(tampered))).status).toBe(401);

    const ok = await api().get('/auth/me').set(auth(body.token));
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe('org@test.com');
  });
});