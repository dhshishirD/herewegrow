// Admin & automated radar handlers for /api/admin/circulars*.
// Protected by requireAdmin (or Bearer RADAR_SECRET for /api/admin/circulars/radar-ingest).

import type { CircularRow } from '../shared/circularPage';
import { VALID_ALERT_SECTORS } from '../shared/jobAlerts';
import { requireAdmin } from './admin';
import type { AuthEnv } from './auth';
import { isAllowedOrigin, json } from './paymently';

export interface RadarEnv extends AuthEnv {
  RADAR_SECRET?: string;
}

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);

export async function handleCircularsAdmin(request: Request, env: RadarEnv, pathname: string): Promise<Response> {
  if (!env.DB) return json({ ok: false, error: 'config' }, 503);

  // Automated GitHub Actions / Cron radar endpoint (allows Bearer RADAR_SECRET or signed-in admin)
  if (pathname === '/api/admin/circulars/radar-ingest') {
    if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
    const auth = request.headers.get('Authorization') ?? '';
    const tokenOk = Boolean(env.RADAR_SECRET && auth === `Bearer ${env.RADAR_SECRET}`);
    if (!tokenOk) {
      if (!isAllowedOrigin(request)) return json({ ok: false, error: 'origin' }, 403);
      const admin = await requireAdmin(env, request);
      if (admin instanceof Response) return admin;
    }

    const body = (await request.json().catch(() => null)) as {
      leads?: { source_name: string; source_url: string; sector: string; link_url: string; link_title: string; link_hash: string }[];
    } | null;
    const leads = Array.isArray(body?.leads) ? body.leads.slice(0, 100) : [];
    let inserted = 0;
    const now = Date.now();
    for (const l of leads) {
      if (!l.link_url || !l.link_hash || !l.link_title) continue;
      const r = await env.DB.prepare(
        `INSERT INTO job_radar_leads (id, source_name, source_url, sector, link_url, link_title, link_hash, status, discovered_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?)
         ON CONFLICT(link_hash) DO NOTHING`,
      )
        .bind(
          crypto.randomUUID(),
          clean(l.source_name).slice(0, 120),
          clean(l.source_url).slice(0, 300),
          VALID_ALERT_SECTORS.has(l.sector) ? l.sector : 'all',
          clean(l.link_url).slice(0, 400),
          clean(l.link_title).slice(0, 220),
          clean(l.link_hash).slice(0, 64),
          now,
        )
        .run();
      if ((r.meta?.changes ?? 0) > 0) inserted++;
    }
    return json({ ok: true, received: leads.length, inserted });
  }

  // All remaining routes require a signed-in admin
  if (request.method !== 'GET' && !isAllowedOrigin(request)) return json({ ok: false, error: 'origin' }, 403);
  const admin = await requireAdmin(env, request);
  if (admin instanceof Response) return admin;

  if (pathname === '/api/admin/circulars' && request.method === 'GET') {
    const circulars =
      (await env.DB.prepare(`SELECT * FROM circulars ORDER BY updated_at DESC LIMIT 200`).all<CircularRow>()).results ?? [];
    const leads =
      (
        await env.DB.prepare(`SELECT * FROM job_radar_leads WHERE status = 'new' ORDER BY discovered_at DESC LIMIT 100`).all<{
          id: string;
          source_name: string;
          source_url: string;
          sector: string;
          link_url: string;
          link_title: string;
          discovered_at: number;
        }>()
      ).results ?? [];
    const subCounts =
      (
        await env.DB.prepare(`SELECT sector, COUNT(*) AS count FROM job_subscribers WHERE status = 'active' GROUP BY sector`).all<{
          sector: string;
          count: number;
        }>()
      ).results ?? [];
    return json({ ok: true, circulars, leads, subCounts });
  }

  if (pathname === '/api/admin/circulars/save' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return json({ ok: false, error: 'invalid' }, 400);

    const titleEn = clean(body.title_en);
    const titleBn = clean(body.title_bn) || titleEn;
    const employer = clean(body.employer);
    const sector = clean(body.sector);
    const education = clean(body.education);
    const deadline = clean(body.deadline);
    const officialUrl = clean(body.official_url);
    const applyUrl = clean(body.apply_url) || officialUrl;
    const howToApply = clean(body.how_to_apply);

    if (!titleEn || !employer || !VALID_ALERT_SECTORS.has(sector) || !/^\d{4}-\d{2}-\d{2}$/.test(deadline) || !officialUrl) {
      return json({ ok: false, error: 'missing_fields' }, 400);
    }

    const id = clean(body.id) || crypto.randomUUID();
    const slug = slugify(clean(body.slug) || `${employer}-${titleEn}-${deadline.slice(0, 4)}`);
    const skills = Array.isArray(body.skills) ? body.skills : clean(body.skills).split(',').map((s) => s.trim()).filter(Boolean);
    const docs = Array.isArray(body.documents) ? body.documents : clean(body.documents).split(',').map((s) => s.trim()).filter(Boolean);
    const status = body.status === 'closed' || body.status === 'draft' ? body.status : 'active';
    const now = Date.now();

    await env.DB.prepare(
      `INSERT INTO circulars (
        id, slug, title_bn, title_en, employer, sector, vacancies, salary_text, education, experience,
        age_cutoff, deadline, location, official_url, apply_url, how_to_apply, skills_json, documents_json,
        cv_preset, status, created_at, updated_at, closed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        slug = excluded.slug,
        title_bn = excluded.title_bn,
        title_en = excluded.title_en,
        employer = excluded.employer,
        sector = excluded.sector,
        vacancies = excluded.vacancies,
        salary_text = excluded.salary_text,
        education = excluded.education,
        experience = excluded.experience,
        age_cutoff = excluded.age_cutoff,
        deadline = excluded.deadline,
        location = excluded.location,
        official_url = excluded.official_url,
        apply_url = excluded.apply_url,
        how_to_apply = excluded.how_to_apply,
        skills_json = excluded.skills_json,
        documents_json = excluded.documents_json,
        cv_preset = excluded.cv_preset,
        status = excluded.status,
        updated_at = excluded.updated_at,
        closed_at = CASE WHEN excluded.status = 'closed' THEN COALESCE(circulars.closed_at, excluded.updated_at) ELSE NULL END`,
    )
      .bind(
        id,
        slug,
        titleBn,
        titleEn,
        employer,
        sector,
        clean(body.vacancies) || 'Not stated in circular',
        clean(body.salary_text) || 'Not stated in circular',
        education || 'See official circular',
        clean(body.experience) || 'Fresher / Experienced (see circular)',
        clean(body.age_cutoff) || 'Not stated in circular',
        deadline,
        clean(body.location) || 'Bangladesh',
        officialUrl,
        applyUrl,
        howToApply || `Visit ${officialUrl} and follow the circular instructions.`,
        JSON.stringify(skills),
        JSON.stringify(docs),
        clean(body.cv_preset) || 'standard',
        status,
        now,
        now,
        status === 'closed' ? now : null,
      )
      .run();

    if (clean(body.lead_id)) {
      await env.DB.prepare(`UPDATE job_radar_leads SET status = 'published' WHERE id = ?`).bind(clean(body.lead_id)).run();
    }

    return json({ ok: true, id, slug, url: `/jobs/${slug}` });
  }

  if (pathname === '/api/admin/circulars/status' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { id?: string; status?: string } | null;
    if (!body?.id || !body.status || !['active', 'closed', 'draft'].includes(body.status)) {
      return json({ ok: false, error: 'invalid' }, 400);
    }
    const now = Date.now();
    await env.DB.prepare(
      `UPDATE circulars SET status = ?, updated_at = ?, closed_at = CASE WHEN ? = 'closed' THEN COALESCE(closed_at, ?) ELSE NULL END WHERE id = ?`,
    )
      .bind(body.status, now, body.status, now, body.id)
      .run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/circulars/radar-ignore' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { id?: string } | null;
    if (!body?.id) return json({ ok: false, error: 'invalid' }, 400);
    await env.DB.prepare(`UPDATE job_radar_leads SET status = 'ignored' WHERE id = ?`).bind(body.id).run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/circulars/notify' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { sector?: string; slug?: string } | null;
    if (!body?.sector || !body.slug) return json({ ok: false, error: 'invalid' }, 400);
    const subs =
      (
        await env.DB.prepare(
          `SELECT email, phone, sector, unsubscribe_token FROM job_subscribers WHERE status = 'active' AND (sector = ? OR sector = 'all')`,
        )
          .bind(body.sector)
          .all<{ email: string; phone: string | null; sector: string; unsubscribe_token: string }>()
      ).results ?? [];
    return json({
      ok: true,
      count: subs.length,
      subscribers: subs,
      jobUrl: `https://herewegrow.pro/jobs/${body.slug}`,
    });
  }

  return json({ ok: false, error: 'not_found' }, 404);
}
