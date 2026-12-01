import { describe, expect, it } from 'vitest';
import worker from './index';

const env = { ASSETS: { fetch: async () => new Response('asset', { status: 200 }) } } as unknown as Parameters<typeof worker.fetch>[1];

describe('one public address', () => {
  it.each([
    ['http://www.herewegrow.pro/templates?x=1', 'https://herewegrow.pro/templates?x=1'],
    ['https://www.herewegrow.pro/tools/photo-signature-resizer', 'https://herewegrow.pro/tools/photo-signature-resizer'],
    ['http://herewegrow.pro/careers/accountant', 'https://herewegrow.pro/careers/accountant'],
    ['http://www.herewegrow.pro/', 'https://herewegrow.pro/'],
  ])('301s %s', async (from, to) => {
    const res = await worker.fetch(new Request(from), env);
    expect(res.status).toBe(301);
    expect(res.headers.get('Location')).toBe(to);
  });
  it('leaves the real address, other hosts and POSTs alone', async () => {
    expect((await worker.fetch(new Request('https://herewegrow.pro/templates'), env)).status).toBe(200);
    expect((await worker.fetch(new Request('http://localhost:8787/templates'), env)).status).toBe(200);
    expect((await worker.fetch(new Request('https://www.herewegrow.pro/api/x', { method: 'POST', body: '{}' }), env)).status).not.toBe(301);
  });
});
