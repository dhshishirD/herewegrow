import { describe, expect, it } from 'vitest';
import { fakeD1 } from './testkit';
import worker from '../worker/index';
import type { AuthEnv } from './auth';

const makeEnv = (): AuthEnv => ({ DB: fakeD1() }) as unknown as AuthEnv;

describe('job alerts API', () => {
  it('subscribes a user for a sector and upserts duplicates cleanly', async () => {
    const env = makeEnv();
    const req1 = new Request('https://herewegrow.pro/api/job-alerts/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://herewegrow.pro' },
      body: JSON.stringify({ email: 'Shishir@Example.com', phone: '01712-345678', sector: 'healthcare' }),
    });
    const res1 = await worker.fetch(req1, env as Parameters<typeof worker.fetch>[1]);
    expect(res1.status).toBe(201);
    expect(await res1.json()).toEqual({ ok: true, sector: 'healthcare' });

    // Re-subscribe same email + sector updates instead of throwing
    const req2 = new Request('https://herewegrow.pro/api/job-alerts/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://herewegrow.pro' },
      body: JSON.stringify({ email: 'shishir@example.com', sector: 'healthcare' }),
    });
    const res2 = await worker.fetch(req2, env as Parameters<typeof worker.fetch>[1]);
    expect(res2.status).toBe(201);
  });

  it('rejects invalid email or unknown sector', async () => {
    const env = makeEnv();
    const req = new Request('https://herewegrow.pro/api/job-alerts/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://herewegrow.pro' },
      body: JSON.stringify({ email: 'not-an-email', sector: 'unknown-sector' }),
    });
    const res = await worker.fetch(req, env as Parameters<typeof worker.fetch>[1]);
    expect(res.status).toBe(400);
    const data = (await res.json()) as { ok: boolean; errors: string[] };
    expect(data.ok).toBe(false);
    expect(data.errors).toEqual(['email', 'sector']);
  });
});
