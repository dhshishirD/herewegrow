// Public handlers for /jobs, /jobs/<slug>, and /sitemap-jobs.xml backed by D1 `circulars`.

import { jobsSitemapXml, renderCircularPage, renderJobsIndex, resolveEmployerLogo, type CircularRow, type CircularSummary } from '../shared/circularPage';
import type { D1Like } from './cf';

const JOB_PATH = /^\/jobs\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

/** Current Bangladesh date (UTC+6) in YYYY-MM-DD. */
export const bdTodayIso = (now = Date.now()) => new Date(now + 6 * 3600_000).toISOString().slice(0, 10);

export async function handleLatestJobsApi(env: { DB?: D1Like }): Promise<Response> {
  if (!env.DB) return new Response(JSON.stringify({ ok: false, jobs: [] }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  const today = bdTodayIso();
  const rows =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, experience, status, updated_at, logo_url, official_url
         FROM circulars
         WHERE status = 'active' AND (deadline = '' OR deadline >= ?)
         ORDER BY updated_at DESC LIMIT 6`,
      )
        .bind(today)
        .all<CircularSummary>()
    ).results ?? [];

  const jobs = rows.map((r) => ({ ...r, logo_url: resolveEmployerLogo(r.logo_url, r.official_url) }));
  return new Response(JSON.stringify({ ok: true, jobs }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

const HUB_CATEGORIES = new Set(['govt', 'ngo', 'bank', 'private']);

export async function serveJobsIndex(env: { DB?: D1Like }, request?: Request, categoryOverride?: string): Promise<Response> {
  if (!env.DB) return new Response('Service unavailable', { status: 503 });
  const today = bdTodayIso();
  const filterKey = categoryOverride ?? (request ? (new URL(request.url).searchParams.get('filter') ?? 'all').trim() : 'all');
  const rows =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, experience, status, updated_at, logo_url, official_url
         FROM circulars WHERE status != 'draft' ORDER BY deadline DESC LIMIT 100`,
      ).all<CircularSummary>()
    ).results ?? [];

  const active = rows.filter((r) => r.status === 'active' && (!r.deadline || r.deadline >= today));
  const closed = rows.filter((r) => r.status === 'closed' || (Boolean(r.deadline) && r.deadline < today)).slice(0, 24);
  return new Response(renderJobsIndex(active, closed, filterKey, Boolean(categoryOverride)), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

export async function serveCircularPage(env: { DB?: D1Like }, pathname: string): Promise<Response | null> {
  const slug = JOB_PATH.exec(pathname)?.[1];
  if (!slug || !env.DB) return null;
  if (HUB_CATEGORIES.has(slug)) return serveJobsIndex(env, undefined, slug);

  const row = await env.DB.prepare(`SELECT * FROM circulars WHERE slug = ? AND status != 'draft'`).bind(slug).first<CircularRow>();
  if (!row) return null;

  const today = bdTodayIso();
  const related =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, status, updated_at, logo_url, official_url
         FROM circulars
         WHERE status = 'active' AND (deadline = '' OR deadline >= ?) AND slug != ?
         ORDER BY CASE WHEN sector = ? THEN 0 ELSE 1 END, updated_at DESC LIMIT 6`,
      )
        .bind(today, slug, row.sector)
        .all<CircularSummary>()
    ).results ?? [];

  return new Response(renderCircularPage(row, related, today), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

export async function jobsSitemap(env: { DB?: D1Like }): Promise<Response> {
  const rows = env.DB
    ? ((
        await env.DB.prepare(`SELECT slug, updated_at FROM circulars WHERE status != 'draft' ORDER BY updated_at DESC LIMIT 2000`).all<
          Pick<CircularRow, 'slug' | 'updated_at'>
        >()
      ).results ?? [])
    : [];
  return new Response(jobsSitemapXml(rows), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=1800' },
  });
}
