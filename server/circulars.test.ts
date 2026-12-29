import { describe, expect, it } from 'vitest';
import { fakeD1, fakeKV } from './testkit';
import worker from '../worker/index';
import type { RadarEnv } from './circularsAdmin';
import { dispatchCircularAlerts } from './jobDispatch';
import { resolveEmployerLogo } from '../shared/circularPage';
import { findEmployerHubForCircular } from '../shared/employerHubs';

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

    const filtered = await worker.fetch(
      new Request('https://herewegrow.pro/api/admin/circulars/radar-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-radar-secret' },
        body: JSON.stringify({
          leads: [
            { source_name: 'Bangladesh Police', source_url: 'https://police.gov.bd', sector: 'defense', link_url: 'https://police.gov.bd/c', link_title: 'Circular', link_hash: 'h-gen-1' },
            { source_name: 'Bangladesh Police', source_url: 'https://police.gov.bd', sector: 'defense', link_url: 'https://police.gov.bd/n', link_title: 'Notice', link_hash: 'h-gen-2' },
            { source_name: 'Bangladesh Police', source_url: 'https://police.gov.bd', sector: 'defense', link_url: 'https://police.gov.bd/p', link_title: 'Circular/Posting Order', link_hash: 'h-gen-3' },
            { source_name: 'Bangladesh Police', source_url: 'https://police.gov.bd', sector: 'defense', link_url: 'https://police.gov.bd/r', link_title: 'Recruitment', link_hash: 'h-gen-4' },
            { source_name: 'Grameenphone', source_url: 'https://grameenphone.com', sector: 'tech-corp', link_url: 'https://career.grameenphone.com/', link_title: '.css-1i0sf9g{display:inline-flex;}', link_hash: 'h-gen-5' },
            { source_name: 'Agrani Bank', source_url: 'https://agranibank.org', sector: 'bank-govt', link_url: 'http://192.168.189.17/Home', link_title: 'External Circulars', link_hash: 'h-gen-6' },
            { source_name: 'Pathao', source_url: 'https://careers.pathao.com', sector: 'tech-corp', link_url: 'https://careers.pathao.com/blog/jobs/intern-commerce/', link_title: 'Intern, Commerce', link_hash: 'h-real-1' },
          ],
        }),
      }),
      env as Parameters<typeof worker.fetch>[1],
    );
    expect(filtered.status).toBe(200);
    expect(await filtered.json()).toEqual({ ok: true, received: 7, inserted: 1 });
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
      .bind('c2', 'closed-role', 'পুরোনো পদ', 'Old Role', 'BRB Hospitals', 'healthcare', 'Bachelor', '2020-01-01', 'https://brbhospital.com', 'https://brbhospital.com', 'Apply online', 'closed', now, now)
      .run();

    const idx = await worker.fetch(new Request('https://herewegrow.pro/jobs'), env as Parameters<typeof worker.fetch>[1]);
    expect(idx.status).toBe(200);
    const idxHtml = await idx.text();
    expect(idxHtml).toContain('/jobs/open-role');
    expect(idxHtml).toContain('/jobs/closed-role');

    const openRes = await worker.fetch(new Request('https://herewegrow.pro/jobs/open-role'), env as Parameters<typeof worker.fetch>[1]);
    expect(openRes.status).toBe(200);
    const openHtml = await openRes.text();
    expect(openHtml).toContain('"@type":"JobPosting"');
    expect(openHtml).toContain('/templates/category/bank-job-cv');
    expect(openHtml).toContain('/cover-letter');
    expect(openHtml).toContain('/bdjobs-profile-optimization');
    expect(openHtml).toContain('/linkedin-profile-optimization');
    expect(openHtml).toContain('/account');

    const bankIdx = await worker.fetch(new Request('https://herewegrow.pro/jobs?filter=bank'), env as Parameters<typeof worker.fetch>[1]);
    expect(bankIdx.status).toBe(200);
    const bankHtml = await bankIdx.text();
    expect(bankHtml).toContain('/jobs/open-role');
    expect(bankHtml).toContain('Govt &amp; Teletalk');

    const ngoIdx = await worker.fetch(new Request('https://herewegrow.pro/jobs?filter=ngo'), env as Parameters<typeof worker.fetch>[1]);
    expect(ngoIdx.status).toBe(200);
    expect(await ngoIdx.text()).not.toContain('/jobs/open-role');

    const closedRes = await worker.fetch(new Request('https://herewegrow.pro/jobs/closed-role'), env as Parameters<typeof worker.fetch>[1]);
    expect(closedRes.status).toBe(200);
    const closedHtml = await closedRes.text();
    expect(closedHtml).not.toContain('"@type":"JobPosting"');
    expect(closedHtml).toContain('/jobs/open-role');

    const sm = await worker.fetch(new Request('https://herewegrow.pro/sitemap-jobs.xml'), env as Parameters<typeof worker.fetch>[1]);
    expect(sm.status).toBe(200);
    const smText = await sm.text();
    expect(smText).toContain('https://herewegrow.pro/jobs/open-role');
    expect(smText).not.toContain('https://herewegrow.pro/jobs/closed-role');

    // Legacy D1 rows truncated on a trailing hyphen must still resolve (200, not 404).
    await env.DB!.prepare(
      `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind('c3', 'mbcmlp-master-trainer-2027-', 'মাস্টার ট্রেইনার', 'Master Trainer', 'IF', 'govt', 'Masters', '2099-12-31', 'https://example.gov.bd', 'https://example.gov.bd', 'Apply online', 'active', now, now)
      .run();
    const trailingRes = await worker.fetch(new Request('https://herewegrow.pro/jobs/mbcmlp-master-trainer-2027-'), env as Parameters<typeof worker.fetch>[1]);
    expect(trailingRes.status).toBe(200);

    const latest = await worker.fetch(new Request('https://herewegrow.pro/api/jobs/latest'), env as Parameters<typeof worker.fetch>[1]);
    expect(latest.status).toBe(200);
    const latestJson = (await latest.json()) as { ok: boolean; jobs: { slug: string }[] };
    expect(latestJson.ok).toBe(true);
    expect(latestJson.jobs.some((j) => j.slug === 'open-role')).toBe(true);
    expect(latestJson.jobs.some((j) => j.slug === 'closed-role')).toBe(false);
  });

  it('matches sector subscribers for in-app alerts, WhatsApp links, and optional Email without paid SMS', async () => {
    const env = makeEnv();
    const now = Date.now();
    await env.DB!.prepare(
      `INSERT INTO job_subscribers (id, email, phone, sector, status, unsubscribe_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'active', ?, ?, ?), (?, ?, ?, ?, 'active', ?, ?, ?)`,
    )
      .bind('s1', 'bank@example.com', '01711000000', 'bank-private', 'tok1', now, now, 's2', 'ngo@example.com', null, 'ngo', 'tok2', now, now)
      .run();

    const calls: string[] = [];
    const mockFetch: typeof fetch = async (input) => {
      calls.push(String(input));
      return new Response(JSON.stringify({ id: 'ok' }), { status: 200 });
    };

    const res = await dispatchCircularAlerts(
      env.DB!,
      { RESEND_API_KEY: 're_test' },
      { slug: 'ebl-tro', employer: 'Eastern Bank PLC', title_bn: 'টিআরও', title_en: 'Trainee Relationship Officer', sector: 'bank-private', deadline: '2026-12-22' },
      { sendEmail: true },
      mockFetch,
    );

    expect(res.count).toBe(1);
    expect(res.emailSent).toBe(1);
    expect(res.whatsappLinks[0]?.url).toContain('https://wa.me/8801711000000?text=');
    expect(calls.length).toBe(1);
    expect(calls[0]).toBe('https://api.resend.com/emails');
  });

  it('supports /jobs search (?q=), deadline sort (?sort=deadline), pagination (?page=2), and SVG icons', async () => {
    const env = makeEnv();
    const now = Date.now();
    for (let i = 1; i <= 26; i++) {
      const slug = `job-${String(i).padStart(2, '0')}`;
      const deadline = i === 1 ? '2099-01-05' : i === 2 ? '2099-01-02' : '2099-12-31';
      await env.DB!.prepare(
        `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, location, vacancies, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          `id-${i}`,
          slug,
          i === 2 ? 'সিনিয়র ব্যাংক অফিসার' : `অফিসার পদ ${i}`,
          i === 2 ? 'Senior Bank Officer' : `Officer Role ${i}`,
          i === 2 ? 'Sonali Bank' : `Employer ${i}`,
          i === 2 ? 'bank-govt' : 'govt',
          'Dhaka',
          '5 posts',
          'Bachelor',
          deadline,
          'https://example.com',
          'https://example.com',
          'Apply online',
          'active',
          now + i,
          now + i,
        )
        .run();
    }

    const page1 = await worker.fetch(new Request('https://herewegrow.pro/jobs'), env as Parameters<typeof worker.fetch>[1]);
    expect(page1.status).toBe(200);
    const p1Html = await page1.text();
    expect(p1Html).toContain('Showing <strong>1–24</strong> of <strong>26</strong> active circulars');
    expect(p1Html).toContain('Page 1 of 2');
    expect(p1Html).toContain('<svg class="ic');

    const page2 = await worker.fetch(new Request('https://herewegrow.pro/jobs?page=2'), env as Parameters<typeof worker.fetch>[1]);
    const p2Html = await page2.text();
    expect(p2Html).toContain('Showing <strong>25–26</strong> of <strong>26</strong> active circulars');
    expect(p2Html).toContain('/jobs/job-01');

    const searched = await worker.fetch(
      new Request('https://herewegrow.pro/jobs?q=Sonali&sort=deadline'),
      env as Parameters<typeof worker.fetch>[1],
    );
    const sHtml = await searched.text();
    expect(sHtml).toContain('Showing <strong>1–1</strong> of <strong>1</strong> active circulars');
    expect(sHtml).toContain('/jobs/job-02');
    expect(sHtml).not.toContain('/jobs/job-03');
    expect(sHtml).toContain('<meta name="robots" content="noindex, follow" />');

    expect(p2Html).toContain('<link rel="canonical" href="https://herewegrow.pro/jobs?page=2" />');
    expect(p1Html).toContain('"@type":"CollectionPage"');

    const itHub = await worker.fetch(new Request('https://herewegrow.pro/jobs/it'), env as Parameters<typeof worker.fetch>[1]);
    expect(itHub.status).toBe(200);
    expect(await itHub.text()).toContain('<link rel="canonical" href="https://herewegrow.pro/jobs/it" />');

    const gone = await worker.fetch(new Request('https://herewegrow.pro/jobs/deleted-missing-slug-999'), env as Parameters<typeof worker.fetch>[1]);
    expect(gone.status).toBe(410);
    expect(await gone.text()).toContain('noindex, follow');

    const emptyHub = await worker.fetch(new Request('https://herewegrow.pro/jobs/company/bangladesh-bank'), env as Parameters<typeof worker.fetch>[1]);
    expect(emptyHub.status).toBe(200);
    expect(await emptyHub.text()).toContain('<meta name="robots" content="noindex, follow" />');
  });

  it('resolves high-res bank logos even for bdjobs URLs, matches exact bank hubs, and filters /api/jobs/latest', async () => {
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/1567058?ln=1', 'BRAC Bank PLC')).toBe('/logos/banks/brac-bank.png');
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/1?ln=1', 'United Commercial Bank PLC')).toBe('/logos/banks/ucb.jpg');
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/2?ln=1', 'Mutual Trust Bank PLC')).toBe('/logos/banks/mutual-trust-bank.png');
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/3?ln=1', 'The Premier Bank PLC')).toBe('/logos/banks/premier-bank.png');
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/4?ln=1', 'Prime Bank PLC.')).toBe('/logos/banks/prime-bank.png');
    expect(resolveEmployerLogo('', 'https://bdjobs.com/h/details/5?ln=1', 'Trust Bank PLC.')).toBe('/logos/banks/trust-bank.png');
    expect(resolveEmployerLogo('https://www.google.com/s2/favicons?domain=api.bdjobs.com&sz=128', 'https://api.bdjobs.com/Jobs', 'রূপালী ব্যাংক পিএলসি')).toBe('/logos/banks/rupali-bank.svg');
    expect(resolveEmployerLogo('https://www.google.com/s2/favicons?domain=api.bdjobs.com&sz=128', 'https://api.bdjobs.com/Jobs', 'Nagad Limited')).toBe('/logos/banks/nagad.png');
    expect(resolveEmployerLogo('https://www.google.com/s2/favicons?domain=api.bdjobs.com&sz=128', 'https://api.bdjobs.com/Jobs', 'Unknown NBFI')).toBe('');

    expect(findEmployerHubForCircular('BRAC Bank PLC', 'https://bdjobs.com/h/details/1567058?ln=1')?.slug).toBe('brac-bank');
    expect(findEmployerHubForCircular('Mutual Trust Bank PLC', 'https://bdjobs.com/h/details/2?ln=1')?.slug).toBe('mutual-trust-bank');
    expect(findEmployerHubForCircular('United Commercial Bank PLC', 'https://bdjobs.com/h/details/1?ln=1')?.slug).toBe('united-commercial-bank');

    const env = makeEnv();
    const now = Date.now();
    await env.DB!.prepare(
      `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind('b1', 'ucb-home-loan', 'বিক্রয় ব্যবস্থাপক', 'Sales Manager - Home Loan', 'United Commercial Bank PLC', 'bank-private', 'Bachelor', '2099-12-31', 'https://bdjobs.com/h/details/1?ln=1', 'https://bdjobs.com/h/details/1?ln=1', 'Apply on Bdjobs', 'active', now, now)
      .run();

    await env.DB!.prepare(
      `INSERT INTO circulars (id, slug, title_bn, title_en, employer, sector, education, deadline, official_url, apply_url, how_to_apply, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind('n1', 'ngo-role', 'প্রোগ্রাম অফিসার', 'Program Officer', 'BRAC', 'ngo', 'Bachelor', '2099-12-31', 'https://careers.brac.net', 'https://careers.brac.net', 'Apply online', 'active', now, now)
      .run();

    const apiRes = await worker.fetch(
      new Request('https://herewegrow.pro/api/jobs/latest?filter=bank&limit=8'),
      env as Parameters<typeof worker.fetch>[1],
    );
    expect(apiRes.status).toBe(200);
    const apiData = (await apiRes.json()) as { ok: boolean; jobs: Array<{ slug: string; logo_url: string }> };
    expect(apiData.ok).toBe(true);
    expect(apiData.jobs).toHaveLength(1);
    expect(apiData.jobs[0]?.slug).toBe('ucb-home-loan');
    expect(apiData.jobs[0]?.logo_url).toBe('/logos/banks/ucb.jpg');

    const ucbHub = await worker.fetch(
      new Request('https://herewegrow.pro/jobs/company/united-commercial-bank'),
      env as Parameters<typeof worker.fetch>[1],
    );
    expect(ucbHub.status).toBe(200);
    const ucbHtml = await ucbHub.text();
    expect(ucbHtml).toContain('/jobs/ucb-home-loan');
    expect(ucbHtml).toContain('/logos/banks/ucb.jpg');
    expect(ucbHtml).toContain('/jobs/company/mutual-trust-bank');
  });

  it('301-redirects legacy 404 CV/biodata/tool URLs to their canonical destinations', async () => {
    const env = makeEnv();
    const cases: Array<[string, string]> = [
      ['/cv-checker', 'https://herewegrow.pro/tools/cv-checker'],
      ['/cv-keyword-match', 'https://herewegrow.pro/tools/job-match'],
      ['/tools/cv-photo-resizer', 'https://herewegrow.pro/tools/photo-signature-resizer'],
      ['/marriage-biodata', 'https://herewegrow.pro/biodata'],
      ['/muslim-marriage-biodata', 'https://herewegrow.pro/blog/muslim-marriage-biodata'],
      ['/marriage-biodata-format', 'https://herewegrow.pro/templates/category/marriage-biodata'],
      ['/abroad-cv', 'https://herewegrow.pro/europass-cv'],
    ];
    for (const [from, to] of cases) {
      const res = await worker.fetch(new Request(`https://herewegrow.pro${from}`), env as Parameters<typeof worker.fetch>[1]);
      expect(res.status, from).toBe(301);
      expect(res.headers.get('location'), from).toBe(to);
    }
  });
});
