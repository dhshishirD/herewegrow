// Career Hub publishing: a published role is rendered once to HTML and stored in KV (career:<slug>),
// so public requests are one KV read. Unpublishing deletes the snapshot. The sitemap comes from D1.

import type { D1Like, KVLike } from './cf';
import { renderRolePage } from './careerPage';
import { escapeHtml } from './markdown';
import type { RolePack } from './rolePack';
import { relatedTemplates } from '../shared/careerTemplates';
import { submitIndexNow } from './indexNow';

export interface CareersEnv {
  DB?: D1Like;
  KV?: KVLike;
}

const SITE = 'https://herewegrow.pro';
const snapshotKey = (slug: string) => `career:${slug}`;
const ROLE_PATH = /^\/careers\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

export type PublishResult = { ok: true; slug: string } | { ok: false; error: 'not_found' | 'config' };

/** Renders the stored pack, saves the snapshot, and marks the role published. Safe to run again to refresh. */
export async function publishRole(env: CareersEnv, id: string, now = Date.now()): Promise<PublishResult> {
  if (!env.DB || !env.KV) return { ok: false, error: 'config' };
  const row = await env.DB.prepare('SELECT slug, pack_json, updated_at FROM roles WHERE id = ?').bind(id).first<{ slug: string; pack_json: string; updated_at: number }>();
  if (!row) return { ok: false, error: 'not_found' };
  await env.KV.put(snapshotKey(row.slug), renderRolePage(JSON.parse(row.pack_json) as RolePack, row.updated_at));
  await env.DB.prepare("UPDATE roles SET status = 'published', published_at = COALESCE(published_at, ?) WHERE id = ?").bind(now, id).run();
  await submitIndexNow([`/careers/${row.slug}`, '/careers', '/sitemap-careers.xml']);
  return { ok: true, slug: row.slug };
}

export async function unpublishRole(env: CareersEnv, id: string): Promise<PublishResult> {
  if (!env.DB || !env.KV) return { ok: false, error: 'config' };
  const row = await env.DB.prepare('SELECT slug FROM roles WHERE id = ?').bind(id).first<{ slug: string }>();
  if (!row) return { ok: false, error: 'not_found' };
  await env.DB.prepare("UPDATE roles SET status = 'draft' WHERE id = ?").bind(id).run();
  await env.KV.delete(snapshotKey(row.slug));
  return { ok: true, slug: row.slug };
}

/** The saved page for GET /careers/<slug>, auto-refreshing stale KV snapshots when DB is available. */
export async function serveCareerPage(env: CareersEnv, pathname: string): Promise<Response | null> {
  const slug = ROLE_PATH.exec(pathname)?.[1];
  if (!slug || !env.KV) return null;
  let html = await env.KV.get(snapshotKey(slug));
  if ((!html || !html.includes('hwg-career-v3')) && env.DB) {
    const row = await env.DB.prepare("SELECT pack_json, updated_at FROM roles WHERE slug = ? AND status = 'published'")
      .bind(slug)
      .first<{ pack_json: string; updated_at: number }>();
    if (row) {
      html = renderRolePage(JSON.parse(row.pack_json) as RolePack, row.updated_at);
      await env.KV.put(snapshotKey(slug), html);
    }
  }
  if (!html) return null;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
}

/** /sitemap-careers.xml: published roles only, with related CV template images for Google Image Search. */
export async function careersSitemap(env: Pick<CareersEnv, 'DB'>): Promise<Response> {
  const rows = env.DB
    ? ((await env.DB.prepare("SELECT slug, title_en, field, updated_at FROM roles WHERE status = 'published' ORDER BY slug").all<{ slug: string; title_en: string; field: string | null; updated_at: number }>()).results ?? [])
    : [];
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const entries = rows.map((r) => {
    const imgs = relatedTemplates(r.title_en, r.field ?? '')
      .map((t) => `<image:image><image:loc>${SITE}/templates/${escapeHtml(t.id)}/thumb.webp</image:loc><image:title>${escapeHtml(t.title.en)} — ${escapeHtml(r.title_en)} CV Template</image:title><image:caption>${escapeHtml(t.title.bn)} (${escapeHtml(t.title.en)})</image:caption></image:image>`)
      .join('');
    return { loc: `${SITE}/careers/${r.slug}`, lastmod: day(r.updated_at), imgs };
  });
  // The /careers index is listed once there is at least one published role (it is noindex while empty).
  if (rows.length) entries.unshift({ loc: `${SITE}/careers`, lastmod: day(Math.max(...rows.map((r) => r.updated_at))), imgs: '' });
  const urls = entries.map((e) => `  <url><loc>${escapeHtml(e.loc)}</loc><lastmod>${e.lastmod}</lastmod>${e.imgs}</url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}${urls ? '\n' : ''}</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
