import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AdminShell } from '../components/AdminShell';
import { useAuth } from '../lib/auth';
import { JOB_ALERT_SECTORS } from '../../shared/jobAlerts';
import type { CircularRow } from '../../shared/circularPage';

interface RadarLead {
  id: string;
  source_name: string;
  source_url: string;
  sector: string;
  link_url: string;
  link_title: string;
  discovered_at: number;
}

interface SubCount {
  sector: string;
  count: number;
}

const EMPTY_FORM = {
  id: '',
  lead_id: '',
  slug: '',
  employer: '',
  title_en: '',
  title_bn: '',
  sector: 'govt',
  vacancies: 'Not stated in circular',
  salary_text: 'Not stated in circular',
  education: '',
  experience: 'Fresher / Experienced (see circular)',
  age_cutoff: 'Max 30 years (see circular)',
  deadline: '',
  location: 'Bangladesh',
  official_url: '',
  apply_url: '',
  how_to_apply: '1. Visit the official circular link below.\n2. Prepare your ATS CV and 300×300 photo.\n3. Submit before the deadline.',
  skills: 'MS Office, Communication, Role-specific skills',
  documents: 'Updated CV (PDF), 300×300 Photo & 300×80 Signature, NID, Certificates',
  status: 'active' as 'active' | 'closed' | 'draft',
};

export function AdminCircularsPage() {
  const { user, openLogin } = useAuth();
  const [circulars, setCirculars] = useState<CircularRow[]>([]);
  const [leads, setLeads] = useState<RadarLead[]>([]);
  const [subCounts, setSubCounts] = useState<SubCount[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [notifyInfo, setNotifyInfo] = useState<{ count: number; emails: string[]; jobUrl: string } | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/circulars');
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      circulars?: CircularRow[];
      leads?: RadarLead[];
      subCounts?: SubCount[];
    } | null;
    if (data?.ok) {
      setCirculars(data.circulars ?? []);
      setLeads(data.leads ?? []);
      setSubCounts(data.subCounts ?? []);
    }
  }, []);

  useEffect(() => {
    if (user?.isAdmin) void load();
  }, [user, load]);

  if (!user) {
    return (
      <AdminShell active="/admin/circulars" title="Job Circulars & Radar">
        <div className="card p-6">
          <p className="text-muted">Sign in with an admin account to manage job circulars and radar leads.</p>
          <button type="button" onClick={openLogin} className="btn btn-primary mt-4">Log in</button>
        </div>
      </AdminShell>
    );
  }

  if (!user.isAdmin) {
    return (
      <AdminShell active="/admin/circulars" title="Job Circulars & Radar">
        <div className="card p-6 text-alert">Admin access required.</div>
      </AdminShell>
    );
  }

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setMsg('Saving...');
    const res = await fetch('/api/admin/circulars/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; error?: string } | null;
    if (data?.ok) {
      setMsg(`Saved & live at ${data.url}`);
      setForm(EMPTY_FORM);
      void load();
    } else {
      setMsg(`Error: ${data?.error ?? 'failed'}`);
    }
  };

  const setStatus = async (id: string, status: 'active' | 'closed' | 'draft') => {
    await fetch('/api/admin/circulars/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    void load();
  };

  const ignoreLead = async (id: string) => {
    await fetch('/api/admin/circulars/radar-ignore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    void load();
  };

  const fillFromLead = (l: RadarLead) => {
    setForm({
      ...EMPTY_FORM,
      lead_id: l.id,
      employer: l.source_name,
      title_en: l.link_title,
      title_bn: l.link_title,
      sector: l.sector === 'all' ? 'govt' : l.sector,
      official_url: l.link_url,
      apply_url: l.link_url,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notifySubscribers = async (sector: string, slug: string) => {
    const res = await fetch('/api/admin/circulars/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sector, slug }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      count?: number;
      subscribers?: { email: string }[];
      jobUrl?: string;
    } | null;
    if (data?.ok) {
      setNotifyInfo({
        count: data.count ?? 0,
        emails: (data.subscribers ?? []).map((s) => s.email),
        jobUrl: data.jobUrl ?? '',
      });
    }
  };

  const totalSubs = subCounts.reduce((s, r) => s + Number(r.count || 0), 0);

  return (
    <AdminShell
      active="/admin/circulars"
      title="Job Circulars & Radar"
      subtitle="Publish long-form SEO circulars, flip expired circulars to Closed (never 404), and match sector subscribers."
    >
      <div className="wrap max-w-6xl -mt-16 space-y-8">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-muted">Published Circulars</p>
            <p className="mt-1 text-3xl font-bold text-ink">{circulars.length}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-muted">New Radar Leads</p>
            <p className="mt-1 text-3xl font-bold text-leaf">{leads.length}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-muted">Active Alert Subscribers</p>
            <p className="mt-1 text-3xl font-bold text-gold">{totalSubs}</p>
          </div>
        </div>

        {/* Create / Edit Form */}
        <form onSubmit={save} className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{form.id ? 'Edit Circular' : 'Publish Verified Long-Form Circular'}</h2>
            {msg && <span className="text-sm font-semibold text-leaf">{msg}</span>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label">Employer *</label>
              <input className="field" required value={form.employer} onChange={(e) => setForm({ ...form, employer: e.target.value })} placeholder="e.g. BRAC Bank PLC" />
            </div>
            <div>
              <label className="label">Title (English) *</label>
              <input className="field" required value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} placeholder="Management Trainee Officer" />
            </div>
            <div>
              <label className="label">Title (Bangla)</label>
              <input className="field" value={form.title_bn} onChange={(e) => setForm({ ...form, title_bn: e.target.value })} placeholder="ম্যানেজমেন্ট ট্রেইনি অফিসার" />
            </div>
            <div>
              <label className="label">Sector *</label>
              <select className="field" value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })}>
                {JOB_ALERT_SECTORS.filter((s) => s.id !== 'all').map((s) => (
                  <option key={s.id} value={s.id}>{s.en} ({s.bn})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Deadline (YYYY-MM-DD) *</label>
              <input type="date" className="field" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'active' | 'closed' | 'draft' })}>
                <option value="active">Active (Open + JobPosting LD)</option>
                <option value="closed">Closed (200 OK, no JobPosting LD)</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="label">Vacancies</label>
              <input className="field" value={form.vacancies} onChange={(e) => setForm({ ...form, vacancies: e.target.value })} />
            </div>
            <div>
              <label className="label">Salary / Grade</label>
              <input className="field" value={form.salary_text} onChange={(e) => setForm({ ...form, salary_text: e.target.value })} />
            </div>
            <div>
              <label className="label">Education *</label>
              <input className="field" required value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} placeholder="BBA / MBA / BSc" />
            </div>
            <div>
              <label className="label">Official Circular URL *</label>
              <input type="url" className="field" required value={form.official_url} onChange={(e) => setForm({ ...form, official_url: e.target.value })} />
            </div>
            <div>
              <label className="label">Apply URL</label>
              <input type="url" className="field" value={form.apply_url} onChange={(e) => setForm({ ...form, apply_url: e.target.value })} />
            </div>
            <div>
              <label className="label">Custom Slug (optional)</label>
              <input className="field" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated-if-empty" />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Step-by-Step How to Apply (one step per line)</label>
              <textarea rows={3} className="field !min-h-[5rem]" value={form.how_to_apply} onChange={(e) => setForm({ ...form, how_to_apply: e.target.value })} />
            </div>
            <div className="space-y-3">
              <div>
                <label className="label">Required Skills (comma separated)</label>
                <input className="field" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />
              </div>
              <div>
                <label className="label">Required Documents (comma separated)</label>
                <input className="field" value={form.documents} onChange={(e) => setForm({ ...form, documents: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">Save &amp; Publish /jobs/{form.slug || '...'}</button>
            {form.id && <button type="button" onClick={() => setForm(EMPTY_FORM)} className="btn btn-quiet">Cancel Edit</button>}
          </div>
        </form>

        {/* Subscriber Match Drawer */}
        {notifyInfo && (
          <div className="rounded-2xl border border-gold/40 bg-gold-soft/40 p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">Matching Subscribers ({notifyInfo.count}) for {notifyInfo.jobUrl}</h3>
              <button type="button" onClick={() => setNotifyInfo(null)} className="text-xs font-semibold text-muted hover:underline">Close</button>
            </div>
            <p className="mt-2 break-all text-sm text-ink">{notifyInfo.emails.join(', ') || 'No active subscribers in this sector yet.'}</p>
          </div>
        )}

        {/* Radar Leads */}
        {leads.length > 0 && (
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-xl font-bold">New Radar Leads ({leads.length})</h2>
            <div className="space-y-2">
              {leads.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-leaf">{l.source_name}</span> · <span className="text-muted">{l.sector}</span>
                    <p className="truncate font-medium text-ink">
                      <a href={l.link_url} target="_blank" rel="noreferrer" className="hover:underline">{l.link_title} ↗</a>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => fillFromLead(l)} className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs">Prepare Circular</button>
                    <button type="button" onClick={() => void ignoreLead(l.id)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">Ignore</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Circulars List */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-xl font-bold">All Circulars ({circulars.length})</h2>
          {circulars.length === 0 ? (
            <p className="text-sm text-muted">No circulars published yet. Use the form above to publish your first long-form circular.</p>
          ) : (
            <div className="space-y-2">
              {circulars.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3.5 text-sm">
                  <div>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c.status === 'active' ? 'bg-gold-soft text-gold' : 'bg-mist text-alert'}`}>
                      {c.status.toUpperCase()}
                    </span>{' '}
                    <a href={`/jobs/${c.slug}`} target="_blank" rel="noreferrer" className="font-bold text-ink hover:text-leaf hover:underline">
                      {c.title_bn} — {c.employer}
                    </a>
                    <p className="text-xs text-muted">Deadline: {c.deadline} · Sector: {c.sector}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void notifySubscribers(c.sector, c.slug)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                      Match Subscribers
                    </button>
                    {c.status !== 'closed' ? (
                      <button type="button" onClick={() => void setStatus(c.id, 'closed')} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                        Mark Closed
                      </button>
                    ) : (
                      <button type="button" onClick={() => void setStatus(c.id, 'active')} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
