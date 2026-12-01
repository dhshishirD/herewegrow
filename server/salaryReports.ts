// POST /api/salary-report (public): an anonymous salary a visitor wants to share. Stored as 'pending' and never shown on the site
// until reviewed. No name or phone is collected. Visitor text is stored verbatim and only ever rendered as text.

import type { D1Like } from './cf';
import { allow, type AuthEnv } from './auth';
import { clientIp, turnstileOk } from './authHandlers';
import { isAllowedOrigin, json } from './paymently';

export const SALARY_STAGES = ['training', 'confirmed', 'current'] as const;
export const MIN_TK = 5000;
export const MAX_TK = 2000000;
const MAX_BODY_BYTES = 4096;

const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

export async function handleSalaryReport(request: Request, env: AuthEnv): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  if (!isAllowedOrigin(request)) return json({ ok: false, error: 'origin' }, 403);
  if (!env.DB || !env.KV) return json({ ok: false, error: 'config' }, 503);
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

  // A bot filled the hidden field: look successful, store nothing.
  if (typeof body.website === 'string' && body.website !== '') return json({ ok: true }, 201);

  const ip = clientIp(request);
  if (!(await turnstileOk(env, body.turnstile, ip))) return json({ ok: false, error: 'captcha' }, 400);

  const company = text(body.company);
  const role = text(body.role);
  const stage = text(body.stage);
  const monthly = typeof body.monthly === 'number' ? body.monthly : Number(text(body.monthly).replace(/[,\s]/g, ''));
  const yearsRaw = body.years === undefined || body.years === '' || body.years === null ? null : Number(body.years);
  const proof = text(body.proofUrl);
  const errors: string[] = [];
  if (!company || company.length > 80) errors.push('company');
  if (!role || role.length > 80) errors.push('role');
  if (!(SALARY_STAGES as readonly string[]).includes(stage)) errors.push('stage');
  if (!Number.isInteger(monthly) || monthly < MIN_TK || monthly > MAX_TK) errors.push('monthly');
  if (yearsRaw !== null && (!Number.isFinite(yearsRaw) || yearsRaw < 0 || yearsRaw > 50)) errors.push('years');
  if (proof && (proof.length > 200 || !/^https?:\/\/[^\s]+$/i.test(proof))) errors.push('proofUrl');
  if (errors.length) return json({ ok: false, error: 'invalid', errors }, 400);

  if (!(await allow(env.KV, `rl:salary:${ip}`, 3, 3600))) return json({ ok: false, error: 'rate' }, 429);

  const vid = typeof body.vid === 'string' && body.vid && body.vid.length <= 64 ? body.vid : null;
  await env.DB
    .prepare('INSERT INTO salary_reports (id, created_at, company, role, stage, monthly_tk, years, proof_url, vid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), Date.now(), company, role, stage, monthly, yearsRaw, proof || null, vid)
    .run();
  return json({ ok: true }, 201);
}

export type ReportStatus = 'pending' | 'approved' | 'rejected';
export const REPORT_STATUSES: readonly ReportStatus[] = ['pending', 'approved', 'rejected'];
const LIST_LIMIT = 200;

export interface ReportRow {
  id: string; createdAt: number; company: string; role: string; stage: string; monthlyTk: number;
  years: number | null; proofUrl: string | null; status: ReportStatus;
}
interface DbRow {
  id: string; created_at: number; company: string; role: string; stage: string; monthly_tk: number;
  years: number | null; proof_url: string | null; status: ReportStatus;
}

/** Newest first, at most 200. */
export async function listReports(db: D1Like, status: ReportStatus = 'pending'): Promise<ReportRow[]> {
  const r = await db.prepare(`SELECT * FROM salary_reports WHERE status = ? ORDER BY created_at DESC LIMIT ${LIST_LIMIT}`).bind(status).all<DbRow>();
  return (r.results ?? []).map((m) => ({
    id: m.id, createdAt: m.created_at, company: m.company, role: m.role, stage: m.stage, monthlyTk: m.monthly_tk,
    years: m.years, proofUrl: m.proof_url, status: m.status,
  }));
}

/** False when the id does not exist. */
export async function setReportStatus(db: D1Like, id: string, status: ReportStatus): Promise<boolean> {
  const r = await db.prepare('UPDATE salary_reports SET status = ? WHERE id = ?').bind(status, id).run();
  return (r.meta?.changes ?? 0) > 0;
}

export async function countPendingReports(db: D1Like): Promise<number> {
  const r = await db.prepare("SELECT COUNT(*) AS n FROM salary_reports WHERE status = 'pending'").first<{ n: number }>();
  return r?.n ?? 0;
}
