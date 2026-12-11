import { useEffect, useState } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import {
  JOB_CIRCULARS_ANSWER,
  JOB_CIRCULARS_AUTHOR,
  JOB_CIRCULARS_BLOCKS,
  JOB_CIRCULARS_FAQ,
  JOB_CIRCULARS_LINKS,
  JOB_CIRCULARS_PATH,
  JOB_CIRCULARS_SEO,
  JOB_CIRCULARS_UPDATED,
  OFFICIAL_PORTALS,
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

/** /job-circular-bangladesh: Bangladesh Govt, Bank, NGO & Overseas job circular verification & CV hub. */
export function JobCircularsPage() {
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    setPageMeta(JOB_CIRCULARS_SEO.title, JOB_CIRCULARS_SEO.description, JOB_CIRCULARS_PATH);
  }, []);

  const visiblePortals = filter === 'all' ? OFFICIAL_PORTALS : OFFICIAL_PORTALS.filter((p) => p.id === filter);

  return (
    <>
      <PageHead
        crumbs={[{ label: 'Job Circular Bangladesh' }]}
        title={JOB_CIRCULARS_SEO.h1}
        intro={<p className="text-base font-medium text-ink sm:text-lg">{JOB_CIRCULARS_ANSWER}</p>}
      />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div className="flex flex-wrap gap-3">
          <Link href="/builder" className="btn-primary">
            ফ্রি সিভি তৈরি করুন
          </Link>
          <Link href="/tools/photo-signature-resizer" className="btn-secondary">
            টেলিটক ছবি ও স্বাক্ষর রিসাইজার
          </Link>
          <Link href="/tools/scam-shield" className="btn-secondary">
            ভুয়া সার্কুলার যাচাই (Scam Shield)
          </Link>
        </div>

        <section id="portals" className="space-y-4">
          <h2 className="text-2xl sm:text-3xl">অফিসিয়াল জব সার্কুলার পোর্টাল (বাংলাদেশ ২০২৬)</h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  filter === f.id ? 'border-accent bg-accent text-white' : 'border-line bg-white text-ink hover:border-ink/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {visiblePortals.map((p) => (
              <div key={p.id} className="rounded-xl border border-line bg-white p-5 shadow-xs">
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
    </>
  );
}
