import { beforeEach, describe, expect, it } from 'vitest';
import { FREE_TEMPLATE_IDS } from '../shared/freeTemplates';
import { parseTrack } from './analytics';
import { freeLimiter, handleFreeDownload } from './freeDownload';
import type { Env } from './paymently';
import { fakeD1 } from './testkit';

const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36';

/** A bucket that records every key asked for. */
const bucket = (keys: string[]) => {
  const asked: string[] = [];
  const FILES = {
    head: async (k: string) => (keys.includes(k) ? { size: 4 } : null),
    get: async (k: string) => {
      asked.push(k);
      return keys.includes(k) ? { body: 'docx', size: 4 } : null;
    },
  } as unknown as Env['FILES'];
  return { FILES, asked };
};

const freeKeys = FREE_TEMPLATE_IDS.map((id) => `free/${id}.docx`);
const req = (query: string, headers: Record<string, string> = {}) =>
  new Request(`https://herewegrow.pro/api/free-download${query}`, { headers: { 'User-Agent': UA, ...headers } });
const rows = async (env: Env) => (await env.DB!.prepare('SELECT name, path, meta, dedupe_key, vid FROM events').all<{ name: string; path: string; meta: string; dedupe_key: string | null; vid: string | null }>()).results;

beforeEach(() => freeLimiter.reset());

describe('free template download', () => {
  it('serves each of the three free files with no payment, login or form', async () => {
    const env = { FILES: bucket(freeKeys).FILES } as Env;
    expect(FREE_TEMPLATE_IDS).toEqual(['ats-minimalist-single-page', 'ats-classic-professional-2page', 'ats-banking-standard-bd']);
    for (const id of FREE_TEMPLATE_IDS) {
      const res = await handleFreeDownload(req(`?id=${id}`), env);
      expect(res.status, id).toBe(200);
      expect(res.headers.get('Content-Type')).toContain('wordprocessingml');
      expect(res.headers.get('Content-Disposition')).toBe(`attachment; filename="HereWeGrow-${id}.docx"`);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
      expect(await res.text()).toBe('docx');
    }
  });

  it('refuses paid, unknown and path-like ids without touching the bucket', async () => {
    const b = bucket([...freeKeys, 'ats-modern-corporate-2page.docx', 'pack-best-40.zip']);
    const env = { FILES: b.FILES } as Env;
    const bad = [
      'ats-modern-corporate-2page', 'nope', '', '../pack-best-40.zip', 'pack-best-40.zip', 'free/ats-minimalist-single-page.docx',
      'ats-minimalist-single-page.docx', 'ats-minimalist-single-page/../ats-modern-corporate-2page', 'ATS-MINIMALIST-SINGLE-PAGE', ' ats-minimalist-single-page',
    ];
    for (const id of bad) expect((await handleFreeDownload(req(`?id=${encodeURIComponent(id)}`), env)).status, JSON.stringify(id)).toBe(404);
    expect((await handleFreeDownload(req(''), env)).status).toBe(404);
    expect(b.asked).toEqual([]);
  });

  it('builds the storage key itself and ignores any file or key sent in the request', async () => {
    const b = bucket(freeKeys);
    await handleFreeDownload(req('?id=ats-minimalist-single-page&f=pack-best-40.zip&key=secret'), { FILES: b.FILES } as Env);
    expect(b.asked).toEqual(['free/ats-minimalist-single-page.docx']);
  });

  it('never falls back to the paid copy: nothing is served until a checked file is in free/', async () => {
    const b = bucket(FREE_TEMPLATE_IDS.map((id) => `${id}.docx`));
    const env = { FILES: b.FILES, DB: fakeD1() } as Env;
    const res = await handleFreeDownload(req('?id=ats-banking-standard-bd'), env);
    expect(res.status).toBe(404);
    expect(b.asked).toEqual(['free/ats-banking-standard-bd.docx']);
    expect(await rows(env)).toEqual([]);
  });

  it('records one free_template_download with the template and source page, not a purchase', async () => {
    const env = { FILES: bucket(freeKeys).FILES, DB: fakeD1() } as Env;
    await handleFreeDownload(req('?id=ats-banking-standard-bd&from=%2Fcv-format-bd'), env);
    const all = await rows(env);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ name: 'free_template_download', path: '/cv-format-bd', dedupe_key: null, vid: null });
    expect(JSON.parse(all[0].meta)).toEqual({ id: 'ats-banking-standard-bd', from: '/cv-format-bd' });
  });

  it('does not count bots, and drops a source that is not a page path', async () => {
    const env = { FILES: bucket(freeKeys).FILES, DB: fakeD1() } as Env;
    await handleFreeDownload(req('?id=ats-banking-standard-bd', { 'User-Agent': 'Googlebot/2.1' }), env);
    expect(await rows(env)).toEqual([]);
    await handleFreeDownload(req('?id=ats-banking-standard-bd&from=https%3A%2F%2Fevil.example'), env);
    expect(JSON.parse((await rows(env))[0].meta).from).toBe('');
  });

  it('still serves the file when counting fails', async () => {
    const broken = { prepare: () => { throw new Error('db down'); } } as unknown as Env['DB'];
    const res = await handleFreeDownload(req('?id=ats-banking-standard-bd'), { FILES: bucket(freeKeys).FILES, DB: broken } as Env);
    expect(res.status).toBe(200);
  });

  it('limits one address to 30 downloads a minute, without blocking others', async () => {
    const env = { FILES: bucket(freeKeys).FILES } as Env;
    const get = (ip: string) => handleFreeDownload(req('?id=ats-banking-standard-bd', { 'CF-Connecting-IP': ip }), env);
    for (let i = 0; i < 30; i++) expect((await get('10.0.0.1')).status).toBe(200);
    expect((await get('10.0.0.1')).status).toBe(429);
    expect((await get('10.0.0.2')).status).toBe(200);
  });

  it('cannot be faked through the public analytics beacon', () => {
    expect(parseTrack({ vid: 'v', type: 'event', name: 'free_template_download', path: '/x' })).toBeNull();
  });
});

describe('worker routing', () => {
  it('sends GET /api/free-download to the free route and refuses other methods', async () => {
    const { default: worker } = await import('../worker/index');
    const env = { FILES: bucket(freeKeys).FILES, ASSETS: { fetch: async () => new Response('site') } } as never;
    const ok = await worker.fetch(req('?id=ats-banking-standard-bd'), env);
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Content-Disposition')).toContain('attachment');
    const posted = await worker.fetch(new Request('https://herewegrow.pro/api/free-download?id=ats-banking-standard-bd', { method: 'POST' }), env);
    expect(posted.status).toBe(404);
  });
});
