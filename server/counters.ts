// Atomic D1 counters for free CV downloads, blog/page views, and CV builder activity.
import type { TrackInput } from './analytics';
import type { D1Like } from './cf';
import { json } from './paymently';

const SAFE_KEY = /^[a-zA-Z0-9:/_.-]{1,180}$/;

export function counterKeysForTrack(input: TrackInput): string[] {
  const keys: string[] = [];
  if (input.type === 'pageview') {
    const p = input.path.split('?')[0].replace(/\/+$/, '') || '/';
    if ((p.startsWith('/blog/') && p.length > 6) || (p.startsWith('/jobs/') && p.length > 6) || (p.startsWith('/careers/') && p.length > 9)) {
      keys.push(`view:${p}`);
    } else if (
      p === '/free-cv-template' ||
      p === '/builder' ||
      p === '/jobs' ||
      p === '/careers' ||
      p === '/job-circular-bangladesh' ||
      p === '/tools/passport-size-photo-maker' ||
      p === '/tools/photo-signature-resizer' ||
      p === '/tools/professional-cv-photo'
    ) {
      keys.push(`view:${p}`);
    }
    if (p === '/builder') keys.push('cv:makers');
    return keys;
  }

  const name = (input.name ?? '').trim();
  let meta: Record<string, unknown> | null = null;
  if (input.meta) {
    try {
      const parsed = JSON.parse(input.meta);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) meta = parsed as Record<string, unknown>;
    } catch {
      meta = null;
    }
  }

  if (name === 'blog_file_download' && meta && typeof meta.file === 'string') {
    const file = meta.file.split('?')[0].slice(0, 160);
    if (file.startsWith('/blog-assets/') || file.startsWith('/downloads/')) keys.push(`dl:${file}`);
  } else if (name === 'free_cv_download' && meta && typeof meta.format === 'string') {
    const fmt = String(meta.format).slice(0, 80);
    const file = typeof meta.file === 'string' ? String(meta.file).slice(0, 20) : 'file';
    keys.push(`dl:free-cv:${fmt}`);
    keys.push(`dl:free-cv:${fmt}:${file}`);
  } else if (name === 'cv_export') {
    keys.push('cv:exports');
    keys.push('cv:makers');
  } else if (name === 'photo_export') {
    keys.push('photo:exports');
  }
  return keys.filter((k) => SAFE_KEY.test(k));
}

export async function bumpCounters(db: D1Like, keys: string[], ts: number = Date.now()): Promise<void> {
  if (!keys.length) return;
  for (const k of keys) {
    await db
      .prepare('INSERT INTO counters (k, n, updated_at) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1, updated_at = excluded.updated_at')
      .bind(k, ts)
      .run();
  }
}

export async function handlePublicCounters(request: Request, env: { DB?: D1Like }): Promise<Response> {
  if (!env.DB) return json({ ok: true, counters: {} });
  const url = new URL(request.url);
  const prefix = url.searchParams.get('prefix');
  const rawKeys = url.searchParams.get('keys');
  const counters: Record<string, number> = {};

  if (prefix && SAFE_KEY.test(prefix)) {
    const res = await env.DB.prepare('SELECT k, n FROM counters WHERE k LIKE ? LIMIT 200').bind(`${prefix}%`).all<{ k: string; n: number }>();
    for (const row of res.results ?? []) counters[row.k] = row.n;
  }

  if (rawKeys) {
    const list = rawKeys
      .split(',')
      .map((s) => s.trim())
      .filter((s) => SAFE_KEY.test(s))
      .slice(0, 40);
    if (list.length) {
      const placeholders = list.map(() => '?').join(',');
      const res = await env.DB.prepare(`SELECT k, n FROM counters WHERE k IN (${placeholders})`).bind(...list).all<{ k: string; n: number }>();
      for (const row of res.results ?? []) counters[row.k] = row.n;
    }
  }

  return new Response(JSON.stringify({ ok: true, counters }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=30',
    },
  });
}

export async function adminCounters(db: D1Like) {
  const res = await db.prepare('SELECT k, n, updated_at FROM counters ORDER BY n DESC LIMIT 300').all<{ k: string; n: number; updated_at: number }>();
  const rows = res.results ?? [];
  const map = new Map(rows.map((r) => [r.k, r.n]));
  const downloads = rows.filter((r) => r.k.startsWith('dl:/') || (r.k.startsWith('dl:free-cv:') && r.k.split(':').length === 3));
  const views = rows.filter((r) => r.k.startsWith('view:'));
  const totalFreeDownloads = downloads.reduce((s, r) => s + r.n, 0);
  const totalBlogViews = views.filter((r) => r.k.startsWith('view:/blog/')).reduce((s, r) => s + r.n, 0);
  return {
    summary: {
      cvMakers: map.get('cv:makers') ?? 0,
      cvExports: map.get('cv:exports') ?? 0,
      totalFreeDownloads,
      totalBlogViews,
    },
    downloads: downloads.map((r) => ({ key: r.k.replace(/^dl:/, ''), count: r.n })),
    views: views.map((r) => ({ key: r.k.replace(/^view:/, ''), count: r.n })),
  };
}
