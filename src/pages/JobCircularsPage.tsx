import { useEffect, useMemo, useState } from 'react';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { StickyBar } from '../components/seo/StickyBar';
import { JobAlertCard } from '../components/JobAlertCard';
import { CareerServiceCard } from '../components/CareerServiceCard';
import { ShareBar } from '../components/ShareBar';
import { useCounters } from '../lib/counters';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track } from '../lib/track';
import {
  calculateAgeOnDate,
  JOB_CIRCULARS_ANSWER,
  JOB_CIRCULARS_AUTHOR,
  JOB_CIRCULARS_BLOCKS,
  JOB_CIRCULARS_FAQ,
  JOB_CIRCULARS_LINKS,
  JOB_CIRCULARS_PATH,
  JOB_CIRCULARS_SEO,
  JOB_CIRCULARS_UPDATED,
  OFFICIAL_PORTALS,
  quickScamScan,
  SECTOR_KITS,
  type OfficialPortal,
} from '../../shared/jobCircularsPage';

type Filter = 'all' | OfficialPortal['id'];

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'সব পোর্টাল' },
  { id: 'govt', label: 'সরকারি (Govt)' },
  { id: 'bcs', label: 'বিসিএস (BCS)' },
  { id: 'bank', label: 'ব্যাংক (Bank)' },
  { id: 'ngo', label: 'এনজিও (NGO)' },
  { id: 'overseas', label: 'বিদেশ (BOESL)' },
];

/** /job-circular-bangladesh: Bangladesh Govt, Bank, NGO & Overseas job circular verification & application-readiness hub. */
export function JobCircularsPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [dob, setDob] = useState('');
  const [cutoff, setCutoff] = useState(JOB_CIRCULARS_UPDATED);
  const [scamText, setScamText] = useState('');

  useEffect(() => {
    setPageMeta(JOB_CIRCULARS_SEO.title, JOB_CIRCULARS_SEO.description, JOB_CIRCULARS_PATH);
  }, []);

  const visiblePortals = filter === 'all' ? OFFICIAL_PORTALS : OFFICIAL_PORTALS.filter((p) => p.id === filter);
  const age = useMemo(() => calculateAgeOnDate(dob, cutoff), [dob, cutoff]);
  const scamFlags = useMemo(() => quickScamScan(scamText), [scamText]);
  const counters = useCounters({ keys: ['view:/job-circular-bangladesh'] });
  const pageViews = counters['view:/job-circular-bangladesh'] ?? 0;

  return (
    <>
      {/* Hero */}
      <section id="circulars-hero" className="relative overflow-hidden bg-leaf-dark text-white">
        <div className="wrap py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-white">Job Circular Bangladesh</li>
            </ol>
          </nav>

          <p className="mt-4 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-saffron">
            Verified Official Portals · Age Calculator · Scam Check · Application Kits
          </p>
          <h1 className="mt-3 max-w-4xl text-3xl text-white sm:text-5xl">{JOB_CIRCULARS_SEO.h1}</h1>
          <p lang="bn" className="mt-4 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
            {JOB_CIRCULARS_ANSWER}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/builder" onClick={() => track('circular_cta', { where: 'hero_builder' })} className="btn btn-primary !bg-saffron !text-ink hover:!bg-white">
              ফ্রি সিভি তৈরি করুন
            </Link>
            <Link href="/tools/photo-signature-resizer" className="btn btn-quiet !border-white/30 !text-white hover:!border-white hover:!bg-white/10">
              টেলিটক ছবি ও স্বাক্ষর (300×300)
            </Link>
            <a href="#age-check" className="btn btn-quiet !border-white/30 !text-white hover:!border-white hover:!bg-white/10">
              বয়স ক্যালকুলেটর
            </a>
          </div>
        </div>
      </section>

      <div className="wrap space-y-12 py-8 sm:space-y-16 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ShareBar title={JOB_CIRCULARS_SEO.h1} path={JOB_CIRCULARS_PATH} compact />
          {pageViews > 0 && <span className="text-sm font-semibold text-leaf">{pageViews.toLocaleString()} জন দেখেছেন</span>}
        </div>
        {/* Official Portals */}
        <section id="portals" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl">অফিসিয়াল জব সার্কুলার পোর্টাল (বাংলাদেশ ২০২৬)</h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  filter === f.id ? 'border-leaf bg-leaf text-white' : 'border-line bg-white text-ink hover:border-ink/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {visiblePortals.map((p) => (
              <div key={p.id} className="rounded-2xl border border-line bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{p.sector}</p>
                <h3 className="mt-1 text-lg font-semibold text-ink">
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {p.name} ({p.domain}) ↗
                  </a>
                </h3>
                <p className="mt-2 text-sm text-ink/90">{p.covers}</p>
                <p className="mt-2 text-sm text-muted">
                  <strong className="text-ink">সিভি ও ফর্ম টিপস:</strong> {p.cvTip}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Age Calculator & Scam Quick-Check */}
        <section id="age-check" className="scroll-mt-20 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <span className="inline-block rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf">
              Govt &amp; BCS Age Calculator
            </span>
            <h2 className="mt-2 text-2xl">সার্কুলারের তারিখ অনুযায়ী বয়স হিসাব করুন</h2>
            <p className="mt-1 text-sm text-muted">
              সরকারি ও বিসিএস বিজ্ঞপ্তির কাট-অফ তারিখে আপনার সঠিক বয়স (বছর-মাস-দিন) দেখুন।
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="age-dob" className="label">জন্ম তারিখ (Date of Birth)</label>
                <input id="age-dob" type="date" className="field" value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
              <div>
                <label htmlFor="age-cut" className="label">বিজ্ঞপ্তির কাট-অফ তারিখ</label>
                <input id="age-cut" type="date" className="field" value={cutoff} onChange={(e) => setCutoff(e.target.value)} />
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-mist/60 p-4 text-sm">
              {!dob ? (
                <p className="text-muted">উপরে জন্ম তারিখ দিলে এখানে বয়স দেখাবে।</p>
              ) : !age ? (
                <p className="text-alert">সঠিক জন্ম তারিখ দিন (কাট-অফ তারিখের আগে হতে হবে)।</p>
              ) : (
                <div className="space-y-1">
                  <p className="text-base font-bold text-ink">
                    বয়স: {age.years} বছর, {age.months} মাস, {age.days} দিন
                  </p>
                  <p className="text-muted">
                    {age.years < 30
                      ? 'সাধারণ ৩০ বছর সীমার মধ্যে আছেন (মূল সার্কুলারে সঠিক সীমা যাচাই করুন)।'
                      : age.years < 32
                        ? '৩০–৩২ বছর সীমার মধ্যে আছেন — সংশ্লিষ্ট বিজ্ঞপ্তির বয়সসীমা দেখে নিন।'
                        : 'বয়স ৩২+ বছর; কিছু নির্দিষ্ট/অভিজ্ঞ পদ বা বয়স-শিথিলযোগ্য বিজ্ঞপ্তি যাচাই করুন।'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <span className="inline-block rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-gold">
              Scam Shield Quick-Check
            </span>
            <h2 className="mt-2 text-2xl">ভুয়া জব সার্কুলার যাচাই (Quick Check)</h2>
            <p className="mt-1 text-sm text-muted">
              Facebook বা WhatsApp-এ পাওয়া মেসেজ পেস্ট করুন—তাৎক্ষণিক সতর্কসংকেত দেখুন।
            </p>
            <textarea
              aria-label="Paste circular or job message"
              rows={3}
              className="field mt-3 !min-h-[5.5rem]"
              value={scamText}
              onChange={(e) => setScamText(e.target.value)}
              placeholder="মেসেজ বা সার্কুলারের লেখা এখানে পেস্ট করুন (যেমন বিকাশ ফি, Gmail, বা ইন্টারভিউ ছাড়া চাকরি)..."
            />
            <div className="mt-3 text-sm">
              {scamText.trim() && scamFlags.length > 0 && (
                <ul className="list-disc space-y-1 rounded-xl bg-mist p-3 pl-7 text-alert">
                  {scamFlags.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              )}
              {scamText.trim() && scamFlags.length === 0 && (
                <p className="rounded-xl bg-gold-soft p-3 text-gold">
                  সাধারণ প্রাথমিক সতর্কসংকেত মেলেনি—তবুও অফিসিয়াল ওয়েবসাইটে যাচাই করুন।
                </p>
              )}
            </div>
            <Link href="/tools/scam-shield" className="btn btn-quiet mt-3 w-full text-sm">
              বিস্তারিত Scam Shield টুলে পরীক্ষা করুন →
            </Link>
          </div>
        </section>

        {/* Job Alert Subscription */}
        <JobAlertCard defaultSector="all" />

        <CareerServiceCard context="Bangladesh Job Circulars Hub" where="job_circulars" />

        {/* Sector Application Kits */}
        <section id="kits" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl">সেক্টরভিত্তিক আবেদন কিট (Teletalk, Bank, NGO, BOESL)</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {SECTOR_KITS.map((k) => (
              <div key={k.id} className="rounded-2xl border border-line bg-white p-5">
                <h3 className="text-xl font-bold text-ink">{k.title}</h3>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink/90">
                  {k.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={k.primaryLink.href} className="btn btn-primary min-h-[38px] !px-3.5 !py-1.5 text-sm">
                    {k.primaryLink.label}
                  </Link>
                  <Link href={k.secondaryLink.href} className="btn btn-quiet min-h-[38px] !px-3.5 !py-1.5 text-sm">
                    {k.secondaryLink.label}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="max-w-3xl space-y-10">
          {JOB_CIRCULARS_BLOCKS.map((b) => (
            <BlockView key={b.id} b={b} />
          ))}
          <FaqView items={JOB_CIRCULARS_FAQ} heading="জব সার্কুলার সংক্রান্ত সাধারণ প্রশ্ন (FAQ)" />
          <section id="tools">
            <h2 className="text-2xl sm:text-3xl">চাকরির আবেদনের প্রয়োজনীয় টুলস ও গাইড</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {JOB_CIRCULARS_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={LINK}>
                    {l.text}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <Foot
          updated={JOB_CIRCULARS_UPDATED}
          checked={JOB_CIRCULARS_UPDATED}
          author={JOB_CIRCULARS_AUTHOR}
          lines={['HereWeGrow সরকারি বা বেসরকারি কোনো নিয়োগকারী সংস্থা নয়; আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন।']}
        />
      </div>

      <StickyBar
        heroId="circulars-hero"
        kind="circulars"
        primary={{ label: 'Build CV free', href: '/builder' }}
        secondary={{ label: 'Photo 300×300', href: '/tools/photo-signature-resizer' }}
      />
    </>
  );
}
