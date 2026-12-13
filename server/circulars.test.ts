import { describe, expect, it } from 'vitest';
import { fakeD1, fakeKV } from './testkit';
import worker from '../worker/index';
import type { RadarEnv } from './circularsAdmin';

function makeEnv(): RadarEnv {
  return { DB: fakeD1(), KV: fakeKV(), SESSION_SECRET: 'test-secret', RADAR_SECRET: 'test-radar-secret' } as unknown as RadarEnv;
}

describe('Phase 2 circulars, /jobs/<slug>, and radar ingest', () => {
  it('ingests radar leads with Bearer RADAR_SECRET and rejects unauthorized requests', async () => {
    const env = makeEnv();
    const bad = await worker.fetch(
      new Request('https://herewegrow.pro/api/admin/circulars/radar-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://herewegrow.pro' },
        body: JSON.stringify({ leads: [] }),
      }),
      env as Parameters<typeof worker.fetch>[1],
    );
    expect(bad.status).toBe(401);

    const ok = await worker.fetch(
      new Request('https://herewegrow.pro/api/admin/circulars/radar-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-radar-secret' },
        body: JSON.stringify({
          leads: [
            {
              source_name: 'BRAC Bank PLC',
              source_url: 'https://www.bracbank.com/en/career',
              sector: 'bank-private',
              link_url: 'https://www.bracbank.com/en/career/mto-2026',
              link_title: 'Management Trainee Officer 2026',
              link_hash: 'hash-brac-mto-2026',
            },
          ],
        }),
      }),
      env as Parameters<typeof worker.fetch>[1],
    );
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ ok: true, received: 1, inserted: 1 });
  });

  it('serves /jobs, active /jobs/<slug> with JobPosting, and closed /jobs/<slug> with 200 OK and no JobPosting', async () => {
    const env = makeEnv();
    const now = Date.now();
    await env.DB!.prepare(
      `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind('c1', 'open-role', 'অফিসার', 'Officer', 'Sonali Bank', 'bank-govt', 'Bachelor', '2099-12-31', 'https://sonalibank.com.bd', 'https://sonalibank.com.bd', 'Apply online', 'active', now, now)
      .run();

    await env.DB!.prepare(
      `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind('c2', 'closed-role', 'পুরোনো পদ', 'Old Role', 'Sonali Bank', 'bank-govt', 'Bachelor', '2020-01-01', 'https://sonalibank.com.bd', 'https://sonalibank.com.bd', 'Apply online', 'closed', now, now)
      .run();

    const idx = await worker.fetch(new Request('https://herewegrow.pro/jobs'), env as Parameters<typeof worker.fetch>[1]);
    expect(idx.status).toBe(200);
    const idxHtml = await idx.text();
    expect(idxHtml).toContain('/jobs/open-role');
    expect(idxHtml).toContain('/jobs/closed-role');

    const openRes = await worker.fetch(new Request('https://herewegrow.pro/jobs/open-role'), env as Parameters<typeof worker.fetch>[1]);
    expect(openRes.status).toBe(200);
    expect(await openRes.text()).toContain('"@type":"JobPosting"');

    const closedRes = await worker.fetch(new Request('https://herewegrow.pro/jobs/closed-role'), env as Parameters<typeof worker.fetch>[1]);
    expect(closedRes.status).toBe(200);
    const closedHtml = await closedRes.text();
    expect(closedHtml).not.toContain('"@type":"JobPosting"');
    expect(closedHtml).toContain('/jobs/open-role');

    const sm = await worker.fetch(new Request('https://herewegrow.pro/sitemap-jobs.xml'), env as Parameters<typeof worker.fetch>[1]);
    expect(sm.status).toBe(200);
    expect(await sm.text()).toContain('https://herewegrow.pro/jobs/open-role');
  });
});
