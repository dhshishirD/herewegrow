import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AuthEnv } from './auth';
import { countPendingReports, handleSalaryReport, listReports, setReportStatus } from './salaryReports';
import { fakeD1, fakeKV } from './testkit';

const setup = () => {
  const db = fakeD1();
  const env: AuthEnv = { DB: db, KV: fakeKV(), SESSION_SECRET: 's' };
  const send = (body: unknown, init: { ip?: string; origin?: string | null } = {}) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', 'CF-Connecting-IP': init.ip ?? '1.2.3.4' };
    if (init.origin !== null) headers.Origin = init.origin ?? 'https://herewegrow.pro';
    return handleSalaryReport(new Request('https://herewegrow.pro/api/salary-report', { method: 'POST', headers, body: JSON.stringify(body) }), env);
  };
  return { db, send };
};
const valid = { company: 'City Bank', role: 'Management Trainee', stage: 'training', monthly: '80,000', years: 0, proofUrl: 'https://example.com/circular', vid: 'v-1' };
const rows = (db: ReturnType<typeof fakeD1>) => db.prepare('SELECT * FROM salary_reports').all<Record<string, unknown>>().then((r) => r.results ?? []);

afterEach(() => vi.unstubAllGlobals());

describe('handleSalaryReport', () => {
  it('stores a valid report as pending with the amount as a number', async () => {
    const { send, db } = setup();
    const res = await send(valid);
    expect(res.status).toBe(201);
    const [r] = await rows(db);
    expect(r).toMatchObject({ company: 'City Bank', role: 'Management Trainee', stage: 'training', monthly_tk: 80000, years: 0, proof_url: 'https://example.com/circular', status: 'pending' });
  });
  it('rejects bad fields and names them', async () => {
    const { send, db } = setup();
    const res = await send({ ...valid, company: '', stage: 'x', monthly: '12', years: 99, proofUrl: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid', errors: ['company', 'stage', 'monthly', 'years', 'proofUrl'] });
    expect(await rows(db)).toHaveLength(0);
  });
  it('accepts a report without years or proof', async () => {
    const { send, db } = setup();
    expect((await send({ company: 'A', role: 'B', stage: 'current', monthly: 45000 })).status).toBe(201);
    expect(await rows(db)).toHaveLength(1);
  });
  it('looks successful but stores nothing when the hidden field is filled', async () => {
    const { send, db } = setup();
    expect((await send({ ...valid, website: 'x' })).status).toBe(201);
    expect(await rows(db)).toHaveLength(0);
  });
  it('rate-limits to three an hour per address and blocks foreign origins', async () => {
    const { send } = setup();
    for (let i = 0; i < 3; i++) expect((await send(valid)).status).toBe(201);
    expect((await send(valid)).status).toBe(429);
    expect((await send(valid, { origin: 'https://evil.example' })).status).toBe(403);
  });

  it('lists pending reports, approves one, and reports not_found for an unknown id', async () => {
    const { send, db } = setup();
    await send(valid);
    await send({ ...valid, company: 'MTB', monthly: 83000 }, { ip: '9.9.9.9' });
    expect(await countPendingReports(db)).toBe(2);
    const [first] = await listReports(db);
    expect(await setReportStatus(db, first.id, 'approved')).toBe(true);
    expect(await countPendingReports(db)).toBe(1);
    expect((await listReports(db, 'approved'))[0]).toMatchObject({ id: first.id, status: 'approved' });
    expect(await setReportStatus(db, 'nope', 'rejected')).toBe(false);
  });
});
