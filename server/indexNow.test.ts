import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, INDEXNOW_KEY_URL, normalizeIndexNowUrls, submitIndexNow } from './indexNow';

describe('IndexNow submission helper', () => {
  it('normalizes relative paths, deduplicates, and filters external hosts', () => {
    const out = normalizeIndexNowUrls([
      '/jobs/ucb-po',
      'https://herewegrow.pro/jobs/ucb-po',
      'http://herewegrow.pro/careers/bank-officer',
      'https://evil.example/phish',
      '',
    ]);
    expect(out).toEqual([
      'https://herewegrow.pro/jobs/ucb-po',
      'https://herewegrow.pro/careers/bank-officer',
    ]);
  });

  it('posts valid IndexNow payload and handles failures safely', async () => {
    let capturedBody: Record<string, unknown> | null = null;
    const okFetch: typeof fetch = async (_url, init) => {
      capturedBody = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
      return new Response('', { status: 202 });
    };
    const res = await submitIndexNow(['/jobs/test-role', '/jobs'], okFetch);
    expect(res).toEqual({ ok: true, submitted: 2, status: 202 });
    expect(capturedBody).toEqual({
      host: 'herewegrow.pro',
      key: INDEXNOW_KEY,
      keyLocation: INDEXNOW_KEY_URL,
      urlList: ['https://herewegrow.pro/jobs/test-role', 'https://herewegrow.pro/jobs'],
    });

    const failFetch: typeof fetch = async () => {
      throw new Error('network down');
    };
    expect(await submitIndexNow(['/jobs/test-role'], failFetch)).toEqual({ ok: false, submitted: 0 });
  });
});
