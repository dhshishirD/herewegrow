import { useState, type FormEvent } from 'react';
import { JOB_ALERT_SECTORS, type JobAlertSectorId } from '../../shared/jobAlerts';
import { Link } from '../lib/router';
import { track } from '../lib/track';

interface Props {
  defaultSector?: JobAlertSectorId;
}

/** Sector-based job alert subscription card (stores subscriber in D1 via POST /api/job-alerts/subscribe). */
export function JobAlertCard({ defaultSector = 'all' }: Props) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState<JobAlertSectorId>(defaultSector);
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) return;
    setState('saving');
    setErrorMsg('');

    try {
      const res = await fetch('/api/job-alerts/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned, phone: phone.trim(), sector, website }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; errors?: string[] };
      if (!res.ok || !data.ok) {
        setState('error');
        setErrorMsg(
          data.errors?.includes('email')
            ? 'সঠিক ইমেইল ঠিকানা লিখুন।'
            : data.errors?.includes('phone')
              ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)।'
              : data.error === 'rate'
                ? 'কিছুক্ষণ পর আবার চেষ্টা করুন।'
                : 'সাবস্ক্রিপশন সেভ করা যায়নি, আবার চেষ্টা করুন।',
        );
        return;
      }
      setState('done');
      track('job_alert_subscribe', { sector });
    } catch {
      setState('error');
      setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    }
  };

  if (state === 'done') {
    const label = JOB_ALERT_SECTORS.find((s) => s.id === sector)?.bn ?? sector;
    return (
      <section id="job-alerts" className="rounded-2xl border border-gold/30 bg-gold-soft/40 p-6 sm:p-7">
        <p className="inline-block rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-gold">
          ✓ Subscribed · সাবস্ক্রিপশন সম্পন্ন
        </p>
        <h2 className="mt-2 text-2xl font-bold text-ink">আপনার জব অ্যালার্ট চালু হয়েছে!</h2>
        <p className="mt-1.5 text-base text-ink/90">
          <strong>{label}</strong> সেক্টরে নতুন ভেরিফায়েড জব সার্কুলার প্রকাশিত হলেই আপনি <strong>{email}</strong>-এ নোটিফিকেশন পাবেন।
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/free-cv-template" className="btn btn-primary text-sm">
            ফ্রি CV টেমপ্লেট ডাউনলোড করুন
          </Link>
          <button type="button" onClick={() => setState('idle')} className="btn btn-quiet text-sm">
            আরেকটি সেক্টর যোগ করুন
          </button>
        </div>
      </section>
    );
  }

  return (
    <section id="job-alerts" className="scroll-mt-20 rounded-2xl border border-leaf/25 bg-leaf-soft/40 p-5 sm:p-7">
      <div className="max-w-2xl">
        <span className="inline-block rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf">
          Free Sector Alerts · ১১ সেক্টরের চাকরির নোটিফিকেশন
        </span>
        <h2 className="mt-2 text-2xl sm:text-3xl">নতুন জব সার্কুলার এলেই ইমেইলে অ্যালার্ট পান</h2>
        <p className="mt-1.5 text-base text-muted">
          আপনার পছন্দের সেক্টর (Govt, BCS, Bank, NGO, Pharma, Healthcare, RMG বা BOESL) বেছে নিন—ভেরিফায়েড বিজ্ঞপ্তি প্রকাশ হলেই আমরা জানাব।
        </p>
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label htmlFor="ja-sector" className="label">Sector · পছন্দের সেক্টর</label>
          <select
            id="ja-sector"
            className="field"
            value={sector}
            onChange={(e) => setSector(e.target.value as JobAlertSectorId)}
          >
            {JOB_ALERT_SECTORS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.bn} — {s.en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ja-email" className="label">Email · ইমেইল</label>
          <input
            id="ja-email"
            type="email"
            required
            className="field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="ja-phone" className="label">WhatsApp / Phone (ঐচ্ছিক)</label>
          <input
            id="ja-phone"
            type="tel"
            className="field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="017XXXXXXXX"
          />
        </div>

        {/* Honeypot */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <button type="submit" disabled={state === 'saving'} className="btn btn-primary w-full lg:w-auto">
          {state === 'saving' ? 'Saving…' : 'Subscribe Free · ফ্রি অ্যালার্ট নিন'}
        </button>
      </form>

      {state === 'error' && <p className="mt-2 text-sm font-medium text-alert">{errorMsg}</p>}
      <p className="mt-2 text-xs text-muted">কোনো স্প্যাম নয়—যেকোনো সময় ১ ক্লিকে আনসাবস্ক্রাইব করা যাবে।</p>
    </section>
  );
}
