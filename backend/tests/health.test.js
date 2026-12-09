import { describe, it, expect } from 'vitest';
import { api } from './helpers.js';

describe('health and routing', () => {
  it('reports ok when the database is reachable', async () => {
    const res = await api().get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('returns JSON 404 for unknown routes', async () => {
    const res = await api().get('/nope');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('does not reveal the framework', async () => {
    const res = await api().get('/health');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});