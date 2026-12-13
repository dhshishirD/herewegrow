// Sector-based job alert subscriptions:
//   POST /api/job-alerts/subscribe        (public: stores email + optional BD phone + sector in D1)
//   GET  /api/job-alerts/unsubscribe      (public: marks subscriber unsubscribed via token)

import { allow, type AuthEnv } from './auth';
import { clientIp } from './authHandlers';
import { isAllowedOrigin, json } from './paymently';
import { VALID_ALERT_SECTORS } from '../shared/jobAlerts';

const MAX_BODY_BYTES = 2048;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export async function handleJobAlertSubscribe(request: Request, env: AuthEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  if (!isAllowedOrigin(request)) return json({ ok: false, error: 'origin' }, 403);
  if (!env.DB) return json({ ok: false, error: 'config' }, 503);

  const declared = Number(request.headers.get('Content-Length'));
  if (declared > MAX_BODY_BYTES) return json({ ok: false, error: 'size' }, 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, error: 'size' }, 413);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('shape');
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'invalid', errors: ['json'] }, 400);
  }

  // Honeypot for bots
  if (typeof body.website === 'string' && body.website !== '') return json({ ok: true }, 201);

  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone).replace(/[\s-]/g, '');
  const sector = clean(body.sector) || 'all';

  const errors: string[] = [];
  if (!EMAIL_RE.test(email) || email.length > 160) errors.push('email');
  if (phone && !/^\+?0?1[3-9]\d{8}$/.test(phone) && !/^8801[3-9]\d{8}$/.test(phone)) errors.push('phone');
  if (!VALID_ALERT_SECTORS.has(sector)) errors.push('sector');
  if (errors.length) return json({ ok: false, error: 'invalid', errors }, 400);

  if (env.KV) {
    const ip = clientIp(request);
    if (!(await allow(env.KV, `rl:jobalert:${ip}`, 10, 3600))) return json({ ok: false, error: 'rate' }, 429);
  }

  const now = Date.now();
  const id = crypto.randomUUID();
  const token = crypto.randomUUID().replace(/-/g, '');

  await env.DB
    .prepare(
      `INSERT INTO job_subscribers (id, email, phone, sector, status, unsubscribe_token, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'active', ?, ?, ?)
       ON CONFLICT(email, sector) DO UPDATE SET
         phone = COALESCE(NULLIF(excluded.phone, ''), job_subscribers.phone),
         status = 'active',
         updated_at = excluded.updated_at`,
    )
    .bind(id, email, phone || null, sector, token, now, now)
    .run();

  return json({ ok: true, sector }, 201);
}

export async function handleJobAlertUnsubscribe(request: Request, env: AuthEnv): Promise<Response> {
  if (request.method !== 'GET') return json({ ok: false, error: 'method' }, 405);
  if (!env.DB) return new Response('Service unavailable', { status: 503 });
  const token = new URL(request.url).searchParams.get('token')?.trim() ?? '';
  if (!token || token.length > 64) return new Response('Invalid unsubscribe link', { status: 400 });

  await env.DB
    .prepare(`UPDATE job_subscribers SET status = 'unsubscribed', updated_at = ? WHERE unsubscribe_token = ?`)
    .bind(Date.now(), token)
    .run();

  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><title>Unsubscribed | HereWeGrow</title></head><body style="font:16px/1.6 system-ui,sans-serif;max-width:520px;margin:48px auto;padding:0 16px;color:#0b1a33"><h1>Unsubscribed</h1><p>You have been unsubscribed from HereWeGrow job alerts. You can re-subscribe anytime at <a href="https://herewegrow.pro/job-circular-bangladesh">herewegrow.pro/job-circular-bangladesh</a>.</p></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
