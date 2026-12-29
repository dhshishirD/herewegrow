// Admin & automated radar handlers for /api/admin/circulars*.
// Protected by requireAdmin (or Bearer RADAR_SECRET for /api/admin/circulars/radar-ingest).

import { isIndexableCircular, resolveEmployerLogo, type CircularRow } from '../shared/circularPage';
import { VALID_ALERT_SECTORS } from '../shared/jobAlerts';
import { requireAdmin } from './admin';
import type { AuthEnv } from './auth';
import type { D1Like } from './cf';
import { fetchStructuredLeadFacts, generateCircularDraft, isGenericOrNonJobLead, sanitizeJobTitle, type AiBinding } from './circularAi';
import { bdTodayIso } from './circulars';
import { dispatchCircularAlerts, type DispatchEnv } from './jobDispatch';
import { submitIndexNow } from './indexNow';
import { scanSourcesChunk } from './radarScan';
import { isAllowedOrigin, json } from './paymently';

export interface RadarEnv extends AuthEnv, DispatchEnv {
  RADAR_SECRET?: string;
  AI?: AiBinding;
}

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 72)
    .replace(/^-+|-+$/g, '');

/** Builds a bounded <=72-char slug without chopping the trailing -YYYY-MM suffix in half. */
function buildCircularSlug(employer: string, titleEn: string, dateTag: string): string {
  const ym = /^\d{4}-\d{2}/.test(dateTag) ? dateTag.slice(0, 7) : '';
  const bodyRaw = slugify(`${employer}-${titleEn}`);
  if (!ym) return bodyRaw;
  const maxBody = 72 - ym.length - 1;
  const trimmedBody = bodyRaw.slice(0, maxBody).replace(/-+$/g, '');
  return trimmedBody ? `${trimmedBody}-${ym}` : ym;
}

async function upsertCircular(db: D1Like, body: Record<string, unknown>): Promise<{ id: string; slug: string; status: 'active' | 'closed' | 'draft' } | null> {
  const titleEn = clean(body.title_en);
  const titleBn = clean(body.title_bn) || titleEn;
  const employer = clean(body.employer);
  const sector = VALID_ALERT_SECTORS.has(clean(body.sector)) ? clean(body.sector) : 'private';
  const education = clean(body.education);
  const rawDeadline = clean(body.deadline);
  const hasValidDeadline = /^\d{4}-\d{2}-\d{2}$/.test(rawDeadline);
  const status: 'active' | 'closed' | 'draft' = body.status === 'closed' ? 'closed' : body.status === 'draft' ? 'draft' : 'active';
  const deadline = hasValidDeadline ? rawDeadline : '';
  const officialUrl = clean(body.official_url);
  const applyUrl = clean(body.apply_url) || officialUrl;
  const howToApply = clean(body.how_to_apply);

  if (!titleEn || !employer || !officialUrl) return null;

  const id = clean(body.id) || crypto.randomUUID();
  const baseSlug = clean(body.slug) ? slugify(clean(body.slug)) : buildCircularSlug(employer, titleEn, deadline || bdTodayIso());
  const slug = baseSlug || `circular-${id.slice(0, 8)}`;
  const skills = Array.isArray(body.skills) ? body.skills : clean(body.skills).split(',').map((s) => s.trim()).filter(Boolean);
  const docs = Array.isArray(body.documents) ? body.documents : clean(body.documents).split(',').map((s) => s.trim()).filter(Boolean);
  const faqs = Array.isArray(body.faqs) ? body.faqs : [];
  const logoUrl = clean(body.logo_url) || resolveEmployerLogo('', officialUrl);
  const now = Date.now();

  await db
    .prepare(
      `INSERT INTO circulars (
        id, slug, title_bn, title_en, employer, sector, vacancies, salary_text, education, experience,
        age_cutoff, deadline, location, official_url, apply_url, how_to_apply, skills_json, documents_json,
        cv_preset, logo_url, overview, selection_process, cv_tips, faqs_json, status, created_at, updated_at, closed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        logo_url = excluded.logo_url,
        overview = excluded.overview,
        selection_process = excluded.selection_process,
        cv_tips = excluded.cv_tips,
        faqs_json = excluded.faqs_json,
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
      logoUrl,
      clean(body.overview),
      clean(body.selection_process),
      clean(body.cv_tips),
      typeof body.faqs_json === 'string' && body.faqs_json.trim() ? body.faqs_json.trim() : JSON.stringify(faqs),
      status,
      now,
      now,
      status === 'closed' ? now : null,
    )
    .run();

  if (clean(body.lead_id)) {
    await db.prepare(`UPDATE job_radar_leads SET status = 'published' WHERE id = ?`).bind(clean(body.lead_id)).run();
  }
  return { id, slug, status };
}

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
      if (isGenericOrNonJobLead(l.link_title, l.link_url)) continue;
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
        await env.DB.prepare(`SELECT * FROM job_radar_leads WHERE status = 'new' ORDER BY discovered_at DESC LIMIT 250`).all<{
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
    const prevId = clean(body.id);
    const prev = prevId
      ? await env.DB.prepare(`SELECT status FROM circulars WHERE id = ?`).bind(prevId).first<{ status: string }>()
      : null;
    const saved = await upsertCircular(env.DB, body);
    if (!saved) return json({ ok: false, error: 'missing_fields_or_deadline' }, 400);

    let dispatch = null;
    if (saved.status === 'active' && prev?.status !== 'active' && body.auto_notify !== false) {
      dispatch = await dispatchCircularAlerts(env.DB, env, {
        slug: saved.slug,
        employer: clean(body.employer),
        title_bn: clean(body.title_bn) || clean(body.title_en),
        title_en: clean(body.title_en),
        sector: VALID_ALERT_SECTORS.has(clean(body.sector)) ? clean(body.sector) : 'private',
        deadline: /^\d{4}-\d{2}-\d{2}$/.test(clean(body.deadline)) ? clean(body.deadline) : '',
      });
    }
    if (saved.status === 'active') {
      await submitIndexNow([`/jobs/${saved.slug}`, '/jobs', '/sitemap-jobs.xml']);
    }
    return json({ ok: true, id: saved.id, slug: saved.slug, status: saved.status, url: `/jobs/${saved.slug}`, dispatch });
  }

  if (pathname === '/api/admin/circulars/ai-draft' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const linkUrl = clean(body?.link_url);
    const linkTitle = clean(body?.link_title) || 'Job Circular';
    const sourceName = clean(body?.source_name) || 'Employer';
    if (!linkUrl) return json({ ok: false, error: 'missing_link_url' }, 400);
    const result = await generateCircularDraft(env.AI, {
      link_url: linkUrl,
      link_title: linkTitle,
      source_name: sourceName,
      source_url: clean(body?.source_url),
      sector: clean(body?.sector) || 'private',
      raw_text: clean(body?.raw_text),
    });
    return json({ ok: true, ...result });
  }

  if (pathname === '/api/admin/circulars/ai-batch' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { lead_ids?: unknown; publish_if_deadline?: boolean } | null;
    const leadIds = Array.isArray(body?.lead_ids)
      ? body.lead_ids.filter((id): id is string => typeof id === 'string' && Boolean(id.trim())).slice(0, 5)
      : [];
    if (!leadIds.length) return json({ ok: false, error: 'no_leads' }, 400);

    const publishIfDeadline = Boolean(body?.publish_if_deadline);
    const today = bdTodayIso();
    let created = 0;
    let published = 0;
    let drafted = 0;
    let skipped = 0;
    const items: { lead_id: string; outcome: string; slug?: string; title?: string }[] = [];

    for (const lid of leadIds) {
      const lead = await env.DB.prepare(
        `SELECT id, source_name, source_url, sector, link_url, link_title FROM job_radar_leads WHERE id = ?`,
      )
        .bind(lid)
        .first<{ id: string; source_name: string; source_url: string; sector: string; link_url: string; link_title: string }>();
      if (!lead) continue;

      const { draft } = await generateCircularDraft(env.AI, {
        link_url: lead.link_url,
        link_title: lead.link_title,
        source_name: lead.source_name,
        source_url: lead.source_url,
        sector: lead.sector,
      });

      if (!draft.is_job_circular) {
        await env.DB.prepare(`UPDATE job_radar_leads SET status = 'ignored' WHERE id = ?`).bind(lead.id).run();
        skipped++;
        items.push({ lead_id: lead.id, outcome: 'skipped_non_job', title: lead.link_title });
        continue;
      }

      const isExpired = Boolean(draft.deadline) && draft.deadline < today;
      const canPublish = publishIfDeadline && !isExpired;
      const saved = await upsertCircular(env.DB, {
        ...draft,
        sector: lead.sector,
        official_url: lead.link_url,
        apply_url: lead.link_url,
        lead_id: lead.id,
        status: isExpired ? 'closed' : canPublish ? 'active' : 'draft',
      });

      if (saved) {
        created++;
        if (saved.status === 'active') published++;
        else drafted++;
        items.push({ lead_id: lead.id, outcome: saved.status, slug: saved.slug, title: draft.title_en });
      }
    }

    const publishedUrls = items.filter((it) => it.outcome === 'active' && it.slug).map((it) => `/jobs/${it.slug}`);
    if (publishedUrls.length) {
      await submitIndexNow([...publishedUrls, '/jobs', '/sitemap-jobs.xml']);
    }
    return json({ ok: true, created, published, drafted, skipped, items });
  }

  if (pathname === '/api/admin/circulars/status' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { id?: string; status?: string } | null;
    if (!body?.id || !body.status || !['active', 'closed', 'draft'].includes(body.status)) {
      return json({ ok: false, error: 'invalid' }, 400);
    }
    const existing = await env.DB.prepare(
      `SELECT slug, employer, title_bn, title_en, sector, deadline, status FROM circulars WHERE id = ?`,
    )
      .bind(body.id)
      .first<{ slug: string; employer: string; title_bn: string; title_en: string; sector: string; deadline: string; status: string }>();
    const now = Date.now();
    await env.DB.prepare(
      `UPDATE circulars SET status = ?, updated_at = ?, closed_at = CASE WHEN ? = 'closed' THEN COALESCE(closed_at, ?) ELSE NULL END WHERE id = ?`,
    )
      .bind(body.status, now, body.status, now, body.id)
      .run();
    let dispatch = null;
    if (existing && body.status === 'active' && existing.status === 'draft') {
      dispatch = await dispatchCircularAlerts(env.DB, env, existing);
    }
    if (existing && body.status === 'active') {
      await submitIndexNow([`/jobs/${existing.slug}`, '/jobs', '/sitemap-jobs.xml']);
    }
    return json({ ok: true, dispatch });
  }

  if (pathname === '/api/admin/circulars/delete' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { id?: string } | null;
    if (!body?.id) return json({ ok: false, error: 'invalid' }, 400);
    await env.DB.prepare(`DELETE FROM circulars WHERE id = ?`).bind(body.id).run();
    return json({ ok: true });
  }

  // Audits active circulars, enriches missing Teletalk/BDJobs facts in bounded batches, deletes UI chrome/category listings, demotes foreign/anonymous stubs, and closes expired/stale undated rows.
  if (pathname === '/api/admin/circulars/cleanup' && request.method === 'POST') {
    const body = (await request.json().catch(() => ({}))) as {
      dryRun?: boolean;
      enrich?: boolean;
      offset?: number;
      limit?: number;
    } | null;
    const dryRun = Boolean(body?.dryRun);
    const shouldEnrich = body?.enrich !== false;
    const offset = typeof body?.offset === 'number' && Number.isFinite(body.offset) ? Math.max(0, Math.floor(body.offset)) : 0;
    const limit = typeof body?.limit === 'number' && Number.isFinite(body.limit) ? Math.max(1, Math.min(20, Math.floor(body.limit))) : 15;
    const today = bdTodayIso();
    const staleCutoff = Date.now() - 45 * 86_400_000;
    const rows =
      (await env.DB.prepare(`SELECT * FROM circulars WHERE status = 'active' LIMIT 2000`).all<CircularRow>()).results ?? [];

    const enrichCandidates = shouldEnrich
      ? rows.filter(
          (r) =>
            /(?:alljobs\.teletalk\.com\.bd|bdjobs\.com\/h\/details|careers\.brac\.net\/jobs\/\d+)/i.test(r.official_url) &&
            (!r.deadline ||
              /^teletalk\s+alljobs\s+portal$/i.test(r.employer.trim()) ||
              /Not stated in circular|See official circular/i.test(r.education)),
        )
      : [];
    const enrichSlice = enrichCandidates.slice(offset, offset + limit);
    const enrichedUpdates: { id: string; slug: string; employer: string; deadline: string; status: 'active' | 'closed'; changes: string[] }[] = [];

    if (!dryRun && enrichSlice.length) {
      const now = Date.now();
      for (const r of enrichSlice) {
        const facts = await fetchStructuredLeadFacts({
          link_url: r.official_url,
          link_title: r.title_en,
          source_name: r.employer,
          sector: r.sector,
        });
        if (!facts) continue;
        const nextEmployer = facts.employer && !/^teletalk\s+alljobs\s+portal$/i.test(facts.employer) ? facts.employer : r.employer;
        const nextTitleEn = sanitizeJobTitle(facts.title_en || r.title_en) || r.title_en;
        const nextTitleBn = facts.title_bn || r.title_bn;
        const nextDeadline = facts.deadline || r.deadline;
        const nextVacancies = facts.vacancies || r.vacancies;
        const nextSalary = facts.salary_text || r.salary_text;
        const nextEducation = facts.education || r.education;
        const nextExperience = facts.experience || r.experience;
        const nextAge = facts.age_cutoff || r.age_cutoff;
        const nextApply = facts.apply_url || r.apply_url;
        const nextStatus: 'active' | 'closed' = nextDeadline && nextDeadline < today ? 'closed' : 'active';
        const changes: string[] = [];
        if (nextEmployer !== r.employer) changes.push('employer');
        if (nextDeadline !== r.deadline) changes.push('deadline');
        if (nextVacancies !== r.vacancies) changes.push('vacancies');
        if (nextSalary !== r.salary_text) changes.push('salary');
        if (nextEducation !== r.education) changes.push('education');
        if (nextApply !== r.apply_url) changes.push('apply_url');
        if (nextStatus !== r.status) changes.push('closed');
        if (changes.length) {
          await env.DB.prepare(
            `UPDATE circulars SET employer = ?, title_en = ?, title_bn = ?, deadline = ?, vacancies = ?, salary_text = ?, education = ?, experience = ?, age_cutoff = ?, apply_url = ?, logo_url = ?, status = ?, closed_at = CASE WHEN ? = 'closed' THEN COALESCE(closed_at, ?) ELSE closed_at END, updated_at = ? WHERE id = ?`,
          )
            .bind(
              nextEmployer,
              nextTitleEn,
              nextTitleBn,
              nextDeadline,
              nextVacancies,
              nextSalary,
              nextEducation,
              nextExperience,
              nextAge,
              nextApply,
              resolveEmployerLogo(r.logo_url, r.official_url, nextEmployer),
              nextStatus,
              nextStatus,
              now,
              now,
              r.id,
            )
            .run();
          r.employer = nextEmployer;
          r.title_en = nextTitleEn;
          r.deadline = nextDeadline;
          r.education = nextEducation;
          r.salary_text = nextSalary;
          r.apply_url = nextApply;
          r.status = nextStatus;
          enrichedUpdates.push({ id: r.id, slug: r.slug, employer: nextEmployer, deadline: nextDeadline, status: nextStatus, changes });
        }
      }
    }

    const actions: { id: string; slug: string; action: 'delete' | 'draft' | 'close' }[] = [];
    for (const r of rows) {
      if (r.status === 'closed') continue;
      if (isGenericOrNonJobLead(r.title_en, r.official_url) || isGenericOrNonJobLead(r.title_en, r.apply_url)) {
        actions.push({ id: r.id, slug: r.slug, action: 'delete' });
      } else if (!isIndexableCircular(r, today)) {
        actions.push({ id: r.id, slug: r.slug, action: 'draft' });
      } else if (!r.deadline && r.updated_at < staleCutoff) {
        actions.push({ id: r.id, slug: r.slug, action: 'close' });
      }
    }
    if (!dryRun && actions.length) {
      const now = Date.now();
      const stmts = actions.map((a) =>
        a.action === 'delete'
          ? env.DB!.prepare(`DELETE FROM circulars WHERE id = ?`).bind(a.id)
          : a.action === 'close'
            ? env.DB!.prepare(`UPDATE circulars SET status = 'closed', closed_at = COALESCE(closed_at, ?), updated_at = ? WHERE id = ?`).bind(now, now, a.id)
            : env.DB!.prepare(`UPDATE circulars SET status = 'draft', updated_at = ? WHERE id = ?`).bind(now, a.id),
      );
      for (let i = 0; i < stmts.length; i += 50) {
        await env.DB.batch(stmts.slice(i, i + 50));
      }
    }
    return json({
      ok: true,
      dryRun,
      scanned: rows.length,
      enrichCandidatesTotal: enrichCandidates.length,
      enrichOffset: offset,
      enrichedCount: enrichedUpdates.length,
      enrichedUpdates,
      affected: actions.length,
      actions,
    });
  }

  if (pathname === '/api/admin/circulars/radar-scan' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { offset?: unknown; limit?: unknown } | null;
    const offset = typeof body?.offset === 'number' && Number.isFinite(body.offset) ? Math.floor(body.offset) : 0;
    const limit = typeof body?.limit === 'number' && Number.isFinite(body.limit) ? Math.floor(body.limit) : 10;
    const result = await scanSourcesChunk(env.DB, offset, limit);
    return json({ ok: true, ...result });
  }

  if (pathname === '/api/admin/circulars/radar-ignore' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as { id?: string } | null;
    if (!body?.id) return json({ ok: false, error: 'invalid' }, 400);
    await env.DB.prepare(`UPDATE job_radar_leads SET status = 'ignored' WHERE id = ?`).bind(body.id).run();
    return json({ ok: true });
  }

  if (pathname === '/api/admin/circulars/notify' && request.method === 'POST') {
    const body = (await request.json().catch(() => null)) as {
      sector?: string;
      slug?: string;
      send_sms?: boolean;
      send_email?: boolean;
    } | null;
    if (!body?.sector || !body.slug) return json({ ok: false, error: 'invalid' }, 400);
    const circ = await env.DB.prepare(`SELECT slug, employer, title_bn, title_en, sector, deadline FROM circulars WHERE slug = ?`)
      .bind(body.slug)
      .first<{ slug: string; employer: string; title_bn: string; title_en: string; sector: string; deadline: string }>();
    const target = circ ?? {
      slug: body.slug,
      employer: 'HereWeGrow',
      title_bn: body.slug,
      title_en: body.slug,
      sector: body.sector,
      deadline: '',
    };
    const result = await dispatchCircularAlerts(env.DB, env, target, {
      sendEmail: Boolean(body.send_email),
    });
    return json({ ok: true, ...result });
  }

  return json({ ok: false, error: 'not_found' }, 404);
}
