import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminShell } from '../components/AdminShell';
import { useAuth } from '../lib/auth';
import { JOB_ALERT_SECTORS } from '../../shared/jobAlerts';
import type { CircularRow } from '../../shared/circularPage';

interface SourceScanResult {
  name: string;
  sector: string;
  url: string;
  httpStatus: number | 'ERR';
  found: number;
  inserted: number;
  error?: string;
}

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
  logo_url: '',
  overview: '',
  selection_process: '',
  cv_tips: '',
  faqs_json: '[]',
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
  const [rawText, setRawText] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [batchProgress, setBatchProgress] = useState('');
  const [publishIfDeadline, setPublishIfDeadline] = useState(true);
  const [scanBusy, setScanBusy] = useState(false);
  const [cleanBusy, setCleanBusy] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [scanResults, setScanResults] = useState<SourceScanResult[]>([]);
  const [scanTab, setScanTab] = useState<'missed' | 'found'>('missed');
  const scanStopRef = useRef(false);
  const rawTextRef = useRef<HTMLTextAreaElement | null>(null);
  const [msg, setMsg] = useState('');
  const [notifyInfo, setNotifyInfo] = useState<{
    sector: string;
    slug: string;
    count: number;
    emails: string[];
    jobUrl: string;
    emailSent: number;
    emailConfigured: boolean;
    whatsappLinks: { phone: string; url: string }[];
  } | null>(null);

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
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      status?: string;
      url?: string;
      error?: string;
      dispatch?: { count?: number; emailSent?: number } | null;
    } | null;
    if (data?.ok) {
      const d = data.dispatch;
      const alertNote = d && d.count ? ` · Matched ${d.count} subscribers (Profile feed updated${d.emailSent ? `, Email: ${d.emailSent}` : ''})` : '';
      setMsg(
        data.status === 'draft'
          ? `Saved as DRAFT (set Active & save to publish ${data.url})`
          : `Saved & live at ${data.url}${alertNote}`,
      );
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

  const deleteCircular = async (id: string) => {
    await fetch('/api/admin/circulars/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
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

  const runLiveScan = async () => {
    scanStopRef.current = false;
    setScanBusy(true);
    setScanResults([]);
    setScanStatus('Starting live scan across verified portals...');
    let offset = 0;
    const limit = 10;
    let totalSources = 0;
    let totalFound = 0;
    let totalInserted = 0;
    try {
      while (!scanStopRef.current) {
        const res = await fetch('/api/admin/circulars/radar-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ offset, limit }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          totalSources?: number;
          scanned?: number;
          found?: number;
          inserted?: number;
          results?: SourceScanResult[];
          error?: string;
        } | null;
        if (!res.ok || !data?.ok) {
          setScanStatus(`Scan stopped: ${data?.error ?? `HTTP ${res.status}`}`);
          break;
        }
        totalSources = data.totalSources ?? totalSources;
        totalFound += data.found ?? 0;
        totalInserted += data.inserted ?? 0;
        if (Array.isArray(data.results)) {
          setScanResults((prev) => [...prev, ...data.results!]);
        }
        offset += data.scanned ?? 0;
        setScanStatus(
          `Scanned ${offset} / ${totalSources} portals · Found ${totalFound} links (${totalInserted} new leads saved)`,
        );
        if (!data.scanned || offset >= totalSources) break;
      }
      if (scanStopRef.current) {
        setScanStatus((prev) => `${prev} (Stopped by admin)`);
      }
      await load();
    } finally {
      setScanBusy(false);
    }
  };

  const runCleanupAndEnrich = async () => {
    setCleanBusy(true);
    setScanStatus('Cleaning non-job/foreign rows & enriching Teletalk/BDJobs circulars...');
    let offset = 0;
    const limit = 15;
    let totalEnriched = 0;
    let totalDeleted = 0;
    let totalDrafted = 0;
    let totalClosed = 0;
    let scanned = 0;
    try {
      for (let round = 0; round < 12; round++) {
        const res = await fetch('/api/admin/circulars/cleanup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dryRun: false, enrich: true, offset, limit }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          scanned?: number;
          enrichCandidatesTotal?: number;
          enrichedCount?: number;
          actions?: { action: 'delete' | 'draft' | 'close' }[];
          error?: string;
        } | null;
        if (!res.ok || !data?.ok) {
          setScanStatus(`Cleanup stopped: ${data?.error ?? `HTTP ${res.status}`}`);
          break;
        }
        scanned = data.scanned ?? scanned;
        const enrichedThisRound = data.enrichedCount ?? 0;
        totalEnriched += enrichedThisRound;
        for (const a of data.actions ?? []) {
          if (a.action === 'delete') totalDeleted++;
          else if (a.action === 'draft') totalDrafted++;
          else totalClosed++;
        }
        const totalCandidates = data.enrichCandidatesTotal ?? 0;
        const step = Math.max(0, limit - enrichedThisRound);
        offset += step;
        setScanStatus(
          `Cleanup progress: ${totalEnriched} enriched (${offset}/${totalCandidates} left), ${totalDeleted} deleted, ${totalDrafted} drafted, ${totalClosed} closed`,
        );
        if (offset >= totalCandidates || (totalCandidates > 0 && step === 0 && enrichedThisRound === 0)) break;
      }
      setScanStatus(
        `Cleanup complete (scanned ${scanned}): ${totalEnriched} enriched, ${totalDeleted} deleted, ${totalDrafted} drafted, ${totalClosed} closed.`,
      );
      await load();
    } finally {
      setCleanBusy(false);
    }
  };

  const prefillMissedSource = (s: SourceScanResult) => {
    setForm({
      ...EMPTY_FORM,
      employer: s.name,
      sector: s.sector === 'all' ? 'govt' : s.sector,
      official_url: s.url,
      apply_url: s.url,
    });
    setMsg(`Ready for ${s.name}: paste the circular text below and click "AI Auto-Fill from URL / Text".`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => rawTextRef.current?.focus(), 350);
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

  const aiAutoFill = async (lead?: RadarLead) => {
    const targetUrl = lead?.link_url ?? form.official_url;
    const targetTitle = lead?.link_title ?? form.title_en;
    const targetEmployer = lead?.source_name ?? form.employer;
    const targetSector = lead ? (lead.sector === 'all' ? 'govt' : lead.sector) : form.sector;
    if (!targetUrl) {
      setMsg('Enter Official Circular URL or pick a lead first.');
      return;
    }
    setAiBusy(true);
    setMsg('AI is reading circular & writing SEO copy...');
    if (lead) window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await fetch('/api/admin/circulars/ai-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_id: lead?.id ?? form.lead_id,
          link_url: targetUrl,
          link_title: targetTitle || 'Job Circular',
          source_name: targetEmployer || 'Employer',
          source_url: lead?.source_url ?? targetUrl,
          sector: targetSector,
          raw_text: lead ? '' : rawText,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        fetchedChars?: number;
        aiUsed?: boolean;
        aiError?: string;
        draft?: {
          employer: string;
          title_en: string;
          title_bn: string;
          vacancies: string;
          salary_text: string;
          education: string;
          experience: string;
          age_cutoff: string;
          deadline: string;
          location: string;
          logo_url: string;
          overview: string;
          selection_process: string;
          cv_tips: string;
          how_to_apply: string;
          skills: string[];
          documents: string[];
          faqs: { q: string; a: string }[];
        };
      } | null;
      if (data?.ok && data.draft) {
        const d = data.draft;
        setForm((prev) => ({
          ...prev,
          lead_id: lead?.id ?? prev.lead_id,
          employer: d.employer,
          title_en: d.title_en,
          title_bn: d.title_bn,
          sector: targetSector,
          vacancies: d.vacancies,
          salary_text: d.salary_text,
          education: d.education,
          experience: d.experience,
          age_cutoff: d.age_cutoff,
          deadline: d.deadline,
          location: d.location,
          official_url: targetUrl,
          apply_url: targetUrl,
          logo_url: d.logo_url,
          overview: d.overview,
          selection_process: d.selection_process,
          cv_tips: d.cv_tips,
          faqs_json: JSON.stringify(d.faqs ?? []),
          how_to_apply: d.how_to_apply,
          skills: d.skills.join(', '),
          documents: d.documents.join(', '),
          status: 'active',
        }));
        setMsg(`AI filled (${data.fetchedChars ?? 0} chars read${data.aiUsed ? ', Workers AI' : `, fallback${data.aiError ? `: ${data.aiError}` : ''}`}). Review & Save!`);
      } else {
        setMsg('AI draft failed.');
      }
    } finally {
      setAiBusy(false);
    }
  };

  const runBatch = async (limit: number) => {
    const queue = leads.slice(0, limit).map((l) => l.id);
    if (!queue.length) return;
    setAiBusy(true);
    let done = 0;
    let totalPub = 0;
    let totalDraft = 0;
    let totalSkip = 0;
    try {
      for (let i = 0; i < queue.length; i += 5) {
        const chunk = queue.slice(i, i + 5);
        setBatchProgress(`Processing ${Math.min(i + chunk.length, queue.length)} / ${queue.length}...`);
        const res = await fetch('/api/admin/circulars/ai-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lead_ids: chunk, publish_if_deadline: publishIfDeadline }),
        });
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          published?: number;
          drafted?: number;
          skipped?: number;
        } | null;
        done += chunk.length;
        if (data?.ok) {
          totalPub += data.published ?? 0;
          totalDraft += data.drafted ?? 0;
          totalSkip += data.skipped ?? 0;
        }
        setBatchProgress(`Done ${done}/${queue.length} · Live: ${totalPub}, Drafts: ${totalDraft}, Skipped non-jobs: ${totalSkip}`);
      }
      await load();
    } finally {
      setAiBusy(false);
    }
  };

  const editCircular = (c: CircularRow) => {
    const parseArr = (raw: string) => {
      try {
        const a = JSON.parse(raw);
        return Array.isArray(a) ? a.join(', ') : '';
      } catch {
        return '';
      }
    };
    setForm({
      id: c.id,
      lead_id: '',
      slug: c.slug,
      employer: c.employer,
      title_en: c.title_en,
      title_bn: c.title_bn,
      sector: c.sector,
      vacancies: c.vacancies,
      salary_text: c.salary_text,
      education: c.education,
      experience: c.experience,
      age_cutoff: c.age_cutoff,
      deadline: c.deadline,
      location: c.location,
      official_url: c.official_url,
      apply_url: c.apply_url,
      logo_url: c.logo_url ?? '',
      overview: c.overview ?? '',
      selection_process: c.selection_process ?? '',
      cv_tips: c.cv_tips ?? '',
      faqs_json: c.faqs_json ?? '[]',
      how_to_apply: c.how_to_apply,
      skills: parseArr(c.skills_json),
      documents: parseArr(c.documents_json),
      status: c.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const notifySubscribers = async (sector: string, slug: string, sendNow = false) => {
    const res = await fetch('/api/admin/circulars/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sector, slug, send_email: sendNow }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      count?: number;
      emails?: string[];
      jobUrl?: string;
      emailSent?: number;
      emailConfigured?: boolean;
      whatsappLinks?: { phone: string; url: string }[];
    } | null;
    if (data?.ok) {
      setNotifyInfo({
        sector,
        slug,
        count: data.count ?? 0,
        emails: data.emails ?? [],
        jobUrl: data.jobUrl ?? '',
        emailSent: data.emailSent ?? 0,
        emailConfigured: Boolean(data.emailConfigured),
        whatsappLinks: data.whatsappLinks ?? [],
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
              <label className="label">Deadline (YYYY-MM-DD, blank = Ongoing)</label>
              <input type="date" className="field" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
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
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Company Logo URL (auto-resolved from official site if blank)</label>
              <div className="flex items-center gap-3">
                {form.logo_url && <img src={form.logo_url} alt="" className="h-9 w-9 rounded-lg border border-line object-contain bg-white p-1" />}
                <input type="url" className="field" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://... (auto-filled from employer domain)" />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-leaf/40 bg-mist/60 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="label !mb-0">AI Auto-Fill (fetches Official URL automatically, or paste circular text if PDF/blocked)</label>
              <button type="button" disabled={aiBusy} onClick={() => void aiAutoFill()} className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs">
                {aiBusy ? 'Working...' : 'AI Auto-Fill from URL / Text'}
              </button>
            </div>
            <textarea
              ref={rawTextRef}
              rows={2}
              className="field !min-h-[3.2rem] text-xs"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Optional: paste copied circular text/PDF text here if the site blocks bots..."
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">Job Overview (SEO Long-Form)</label>
              <textarea rows={3} className="field !min-h-[5rem]" value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} />
            </div>
            <div>
              <label className="label">Selection Process &amp; Exam Prep</label>
              <textarea rows={3} className="field !min-h-[5rem]" value={form.selection_process} onChange={(e) => setForm({ ...form, selection_process: e.target.value })} />
            </div>
            <div>
              <label className="label">Role-Specific CV &amp; Interview Tips</label>
              <textarea rows={3} className="field !min-h-[5rem]" value={form.cv_tips} onChange={(e) => setForm({ ...form, cv_tips: e.target.value })} />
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
          <div className="rounded-2xl border border-gold/40 bg-gold-soft/40 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold">Matching Subscribers ({notifyInfo.count}) for {notifyInfo.jobUrl}</h3>
              <div className="flex items-center gap-2">
                {notifyInfo.count > 0 && notifyInfo.emailConfigured && (
                  <button
                    type="button"
                    onClick={() => void notifySubscribers(notifyInfo.sector, notifyInfo.slug, true)}
                    className="btn btn-primary min-h-[32px] !px-3 !py-1 text-xs"
                  >
                    Send Email Alerts Now
                  </button>
                )}
                <button type="button" onClick={() => setNotifyInfo(null)} className="text-xs font-semibold text-muted hover:underline">Close</button>
              </div>
            </div>
            <p className="text-xs text-muted">
              Profile Alerts: Active on /account (0 cost) · Email:{' '}
              {notifyInfo.emailConfigured ? `${notifyInfo.emailSent} sent` : 'Optional — add RESEND_API_KEY secret for automated email'}
            </p>
            <p className="break-all text-sm text-ink">{notifyInfo.emails.join(', ') || 'No active subscribers in this sector yet.'}</p>
            {notifyInfo.whatsappLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {notifyInfo.whatsappLinks.map((w) => (
                  <a key={w.phone} href={w.url} target="_blank" rel="noreferrer" className="btn btn-quiet min-h-[30px] !px-2.5 !py-1 text-xs">
                    WhatsApp {w.phone} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Real-Time Radar Scanner */}
        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Real-Time Radar Scanner</h2>
              <p className="text-xs text-muted">
                Scan all verified employer portals live in chunks of 10, save new leads, and manually check any blocked or 0-link sites.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={scanBusy || cleanBusy}
                onClick={() => void runCleanupAndEnrich()}
                className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs"
              >
                {cleanBusy ? 'Cleaning & Enriching...' : 'Clean & Enrich Circulars'}
              </button>
              <button
                type="button"
                disabled={scanBusy || cleanBusy}
                onClick={() => void runLiveScan()}
                className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs"
              >
                {scanBusy ? 'Scanning...' : 'Scan All Portals Now'}
              </button>
              {scanBusy && (
                <button
                  type="button"
                  onClick={() => { scanStopRef.current = true; }}
                  className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs text-alert"
                >
                  Stop
                </button>
              )}
            </div>
          </div>

          {scanStatus && (
            <p className="rounded-lg bg-leaf-soft/50 px-3 py-2 text-xs font-semibold text-ink">{scanStatus}</p>
          )}

          {scanResults.length > 0 && (() => {
            const foundList = scanResults.filter((r) => r.found > 0);
            const missedList = scanResults.filter((r) => r.found === 0);
            const shown = scanTab === 'missed' ? missedList : foundList;
            return (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2 border-b border-line pb-2">
                  <button
                    type="button"
                    onClick={() => setScanTab('missed')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${scanTab === 'missed' ? 'bg-ink text-white' : 'bg-mist text-muted hover:text-ink'}`}
                  >
                    Missed / Blocked / 0 Links ({missedList.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setScanTab('found')}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${scanTab === 'found' ? 'bg-leaf text-white' : 'bg-mist text-muted hover:text-ink'}`}
                  >
                    Portals With Jobs ({foundList.length})
                  </button>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                  {shown.map((r) => (
                    <div key={`${r.name}-${r.url}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-2.5 text-xs">
                      <div className="min-w-0 flex-1">
                        <span className={`inline-block rounded px-1.5 py-0.5 font-bold ${r.found > 0 ? 'bg-leaf-soft text-leaf' : 'bg-mist text-alert'}`}>
                          {r.httpStatus === 'ERR' ? (r.error || 'ERR') : r.error ? `${r.httpStatus} (${r.error})` : r.httpStatus} · {r.found} links{r.inserted > 0 ? ` (${r.inserted} new)` : ''}
                        </span>{' '}
                        <span className="font-semibold text-ink">{r.name}</span>{' '}
                        <span className="text-muted">({r.sector})</span>
                      </div>
                      <div className="flex gap-2">
                        <a href={r.url} target="_blank" rel="noreferrer" className="btn btn-quiet min-h-[28px] !px-2.5 !py-0.5 text-xs">
                          Open Site ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => prefillMissedSource(r)}
                          className="btn btn-primary min-h-[28px] !px-2.5 !py-0.5 text-xs"
                        >
                          Paste &amp; AI Draft
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Radar Leads */}
        {leads.length > 0 && (
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">New Radar Leads ({leads.length})</h2>
                <label className="mt-1 inline-flex items-center gap-2 text-xs text-muted">
                  <input type="checkbox" checked={publishIfDeadline} onChange={(e) => setPublishIfDeadline(e.target.checked)} />
                  Auto-publish when verified future deadline is found (otherwise save as Draft)
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" disabled={aiBusy} onClick={() => void runBatch(10)} className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs">
                  AI Draft Top 10
                </button>
                <button type="button" disabled={aiBusy} onClick={() => void runBatch(25)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                  AI Draft Top 25
                </button>
                <button type="button" disabled={aiBusy} onClick={() => void runBatch(leads.length)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                  AI Draft All ({leads.length})
                </button>
              </div>
            </div>
            {batchProgress && <p className="rounded-lg bg-gold-soft/40 px-3 py-2 text-xs font-semibold text-ink">{batchProgress}</p>}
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
                    <button type="button" disabled={aiBusy} onClick={() => void aiAutoFill(l)} className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs">AI Auto-Fill</button>
                    <button type="button" onClick={() => fillFromLead(l)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">Manual</button>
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
                    <p className="text-xs text-muted">Deadline: {c.deadline || 'Ongoing'} · Sector: {c.sector}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => editCircular(c)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs">
                      Edit
                    </button>
                    {c.status === 'draft' && (
                      <button type="button" onClick={() => void setStatus(c.id, 'active')} className="btn btn-primary min-h-[34px] !px-3 !py-1 text-xs">
                        Publish
                      </button>
                    )}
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
                    <button type="button" onClick={() => void deleteCircular(c.id)} className="btn btn-quiet min-h-[34px] !px-3 !py-1 text-xs text-alert">
                      Delete
                    </button>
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
