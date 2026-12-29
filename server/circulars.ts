// Public handlers for /jobs, /jobs/<slug>, and /sitemap-jobs.xml backed by D1 `circulars`.

import {
  isIndexableCircular,
  isPublicCircularAllowed,
  jobsSitemapXml,
  matchesJobFilter,
  renderCircularPage,
  renderEmployerHubPage,
  renderGoneCircularPage,
  renderJobsIndex,
  resolveEmployerLogo,
  type CircularRow,
  type CircularSummary,
} from '../shared/circularPage';
import { findEmployerHub, findEmployerHubForCircular } from '../shared/employerHubs';
import type { D1Like } from './cf';

const JOB_PATH = /^\/jobs\/([a-z0-9][a-z0-9-]*)\/?$/;
const COMPANY_PATH = /^\/jobs\/company\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

/** Current Bangladesh date (UTC+6) in YYYY-MM-DD. */
export const bdTodayIso = (now = Date.now()) => new Date(now + 6 * 3600_000).toISOString().slice(0, 10);

export async function handleLatestJobsApi(env: { DB?: D1Like }, request?: Request): Promise<Response> {
  if (!env.DB) return new Response(JSON.stringify({ ok: false, jobs: [] }), { status: 503, headers: { 'Content-Type': 'application/json' } });
  const today = bdTodayIso();
  const url = request ? new URL(request.url) : null;
  const filterKey = (url?.searchParams.get('filter') ?? 'all').trim().toLowerCase() || 'all';
  const limit = Math.max(1, Math.min(24, Number.parseInt(url?.searchParams.get('limit') ?? '6', 10) || 6));
  const queryLimit = filterKey === 'all' ? limit : 200;
  const rows =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, experience, status, updated_at, logo_url, official_url, apply_url
         FROM circulars
         WHERE status = 'active' AND (deadline = '' OR deadline >= ?)
         ORDER BY updated_at DESC LIMIT ?`,
      )
        .bind(today, queryLimit)
        .all<CircularSummary>()
    ).results ?? [];

  const filtered = rows
    .filter((r) => isPublicCircularAllowed({ ...r, location: r.location ?? '' }, today))
    .filter((r) => (filterKey === 'all' ? true : matchesJobFilter(r, filterKey)));
  const jobs = filtered.slice(0, limit).map((r) => ({ ...r, logo_url: resolveEmployerLogo(r.logo_url, r.official_url, r.employer) }));
  return new Response(JSON.stringify({ ok: true, jobs }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

const HUB_CATEGORIES = new Set(['govt', 'ngo', 'bank', 'private', 'it', 'freshers', 'dhaka']);

export async function serveJobsIndex(env: { DB?: D1Like }, request?: Request, categoryOverride?: string): Promise<Response> {
  if (!env.DB) return new Response('Service unavailable', { status: 503 });
  const today = bdTodayIso();
  const url = request ? new URL(request.url) : null;
  const filterKey = categoryOverride ?? (url ? (url.searchParams.get('filter') ?? 'all').trim() : 'all');
  const query = url ? (url.searchParams.get('q') ?? '').trim() : '';
  const sort = url?.searchParams.get('sort') === 'deadline' ? 'deadline' : 'latest';
  const page = Math.max(1, Number.parseInt(url?.searchParams.get('page') ?? '1', 10) || 1);
  const rawActive =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, experience, status, updated_at, logo_url, official_url, apply_url
         FROM circulars
         WHERE status = 'active' AND (deadline = '' OR deadline >= ?)
         ORDER BY updated_at DESC LIMIT 1000`,
      )
        .bind(today)
        .all<CircularSummary>()
    ).results ?? [];
  const active = rawActive.filter((c) => isPublicCircularAllowed({ ...c, location: c.location ?? '' }, today));
  const closed =
    (
      await env.DB.prepare(
        `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, experience, status, updated_at, logo_url, official_url
         FROM circulars
         WHERE status = 'closed' OR (status = 'active' AND deadline != '' AND deadline < ?)
         ORDER BY deadline DESC, updated_at DESC LIMIT 24`,
      )
        .bind(today)
        .all<CircularSummary>()
    ).results ?? [];
  return new Response(
    renderJobsIndex(active, closed, filterKey, Boolean(categoryOverride), { query, sort, page, pageSize: 24, today }),
    {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    },
  );
}

export async function serveCircularPage(env: { DB?: D1Like }, pathname: string, request?: Request): Promise<Response | null> {
  if (!env.DB) return null;

  const companySlug = COMPANY_PATH.exec(pathname)?.[1];
  if (companySlug) {
    const hub = findEmployerHub(companySlug);
    if (!hub) {
      return new Response(renderGoneCircularPage(pathname), {
        status: 404,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex, follow' },
      });
    }
    const today = bdTodayIso();
    const allNonDraft =
      (
        await env.DB.prepare(
          `SELECT slug, title_bn, title_en, employer, sector, deadline, vacancies, location, status, updated_at, logo_url, official_url, apply_url
           FROM circulars WHERE status != 'draft' ORDER BY updated_at DESC LIMIT 1000`,
        ).all<CircularSummary>()
      ).results ?? [];
    const matching = allNonDraft.filter((c) => findEmployerHubForCircular(c.employer, c.official_url)?.slug === hub.slug);
    const active = matching.filter((c) => isPublicCircularAllowed({ ...c, location: c.location ?? '' }, today));
    const closed = matching.filter((c) => c.status === 'closed' || (Boolean(c.deadline) && c.deadline < today)).slice(0, 12);
    const sameCategorySector = (sec: string) =>
      hub.categoryHub === '/jobs/bank'
        ? sec === 'bank-govt' || sec === 'bank-private'
        : hub.categoryHub === '/jobs/govt'
          ? sec === 'govt' || sec === 'bcs' || sec === 'defense'
          : sec === hub.sector;
    const related = allNonDraft
      .filter((c) => isPublicCircularAllowed({ ...c, location: c.location ?? '' }, today) && sameCategorySector(c.sector) && findEmployerHubForCircular(c.employer, c.official_url)?.slug !== hub.slug)
      .slice(0, 12);
    return new Response(renderEmployerHubPage(hub, active, closed, related), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    });
  }

  const slug = JOB_PATH.exec(pathname)?.[1];
  if (!slug) return null;
  if (HUB_CATEGORIES.has(slug)) return serveJobsIndex(env, request, slug);

  let row = await env.DB.prepare(`SELECT * FROM circulars WHERE slug = ? AND status != 'draft'`).bind(slug).first<CircularRow>();
  if (!row && slug.endsWith('-')) {
    row = await env.DB.prepare(`SELECT * FROM circulars WHERE slug = ? AND status != 'draft'`).bind(slug.replace(/-+$/, '')).first<CircularRow>();
  }
  if (!row) {
    return new Response(renderGoneCircularPage(pathname), {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex, follow' },
    });
  }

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
  const today = bdTodayIso();
  const rows = env.DB
    ? (
        (
          await env.DB.prepare(
            `SELECT slug, updated_at, status, deadline, overview, education, salary_text, location, employer, title_en, official_url, apply_url
             FROM circulars
             WHERE status = 'active' AND (deadline = '' OR deadline >= ?)
             ORDER BY updated_at DESC LIMIT 2000`,
          )
            .bind(today)
            .all<
              Pick<
                CircularRow,
                | 'slug'
                | 'updated_at'
                | 'status'
                | 'deadline'
                | 'overview'
                | 'education'
                | 'salary_text'
                | 'location'
                | 'employer'
                | 'title_en'
                | 'official_url'
                | 'apply_url'
              >
            >()
        ).results ?? []
      ).filter((r) => isIndexableCircular(r, today))
    : [];
  const activeHubs = new Set<string>();
  for (const r of rows) {
    const hub = findEmployerHubForCircular(r.employer, r.official_url);
    if (hub) activeHubs.add(hub.slug);
  }
  return new Response(jobsSitemapXml(rows, activeHubs), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=1800' },
  });
}
