import { useEffect, useState } from 'react';
import { PageHead } from '../components/PageHead';
import { BlockView, FaqView, Foot, LINK } from '../components/seo/Blocks';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import {
  INTERVIEW_ANSWER,
  INTERVIEW_AUTHOR,
  INTERVIEW_BLOCKS,
  INTERVIEW_FAQ,
  INTERVIEW_LINKS,
  INTERVIEW_PATH,
  INTERVIEW_QAS,
  INTERVIEW_SEO,
  INTERVIEW_UPDATED,
  type InterviewQA,
} from '../../shared/interviewPage';

type Filter = 'all' | InterviewQA['category'];

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'সব প্রশ্ন' },
  { id: 'intro', label: 'নিজের পরিচয় ও ফ্রেশার' },
  { id: 'corporate', label: 'ব্যাংক ও কর্পোরেট' },
  { id: 'govt', label: 'সরকারি ও বিসিএস ভাইভা' },
  { id: 'ngo', label: 'এনজিও (NGO)' },
];

/** /interview-questions-bangladesh: Top Bangladesh job interview Q&As with English & Bangla copy-paste samples. */
export function InterviewPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setPageMeta(INTERVIEW_SEO.title, INTERVIEW_SEO.description, INTERVIEW_PATH);
  }, []);

  const visibleQas = filter === 'all' ? INTERVIEW_QAS : INTERVIEW_QAS.filter((q) => q.category === filter);

  const copyText = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    });
  };

  return (
    <>
      <PageHead
        crumbs={[{ label: 'Interview Questions BD' }]}
        title={INTERVIEW_SEO.h1}
        intro={<p className="text-base font-medium text-ink sm:text-lg">{INTERVIEW_ANSWER}</p>}
      />
      <div className="wrap space-y-10 py-8 text-base sm:space-y-12 sm:py-10">
        <div className="flex flex-wrap gap-3">
          <Link href="/builder" className="btn-primary">
            ইন্টারভিউ-রেডি সিভি বানান (ফ্রি)
          </Link>
          <Link href="/tools/cv-checker" className="btn-secondary">
            ফ্রি CV চেকার
          </Link>
          <Link href="/blog/tell-me-about-yourself" className="btn-secondary">
            “নিজের সম্পর্কে বলুন” গাইড
          </Link>
        </div>

        <section id="questions" className="space-y-5">
          <h2 className="text-2xl sm:text-3xl">শীর্ষ ইন্টারভিউ প্রশ্ন ও কপি-পেস্ট উত্তর (২০২৬)</h2>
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

          <div className="space-y-5">
            {visibleQas.map((q, idx) => (
              <article key={q.id} className="rounded-xl border border-line bg-white p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-muted">
                    {idx + 1}. {q.categoryLabel}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-ink">
                  {q.question} <span className="font-normal text-muted">({q.questionBn})</span>
                </h3>
                <p className="text-sm text-ink/85">
                  <strong>টিপস:</strong> {q.howToAnswer}
                </p>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-line bg-paper p-3.5 text-sm">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <strong className="text-xs uppercase tracking-wide text-muted">English Sample</strong>
                      <button
                        type="button"
                        onClick={() => copyText(`${q.id}-en`, q.sampleEn)}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        {copiedKey === `${q.id}-en` ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-ink/90">{q.sampleEn}</p>
                  </div>

                  <div className="rounded-lg border border-line bg-paper p-3.5 text-sm">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <strong className="text-xs uppercase tracking-wide text-muted">বাংলা নমুনা</strong>
                      <button
                        type="button"
                        onClick={() => copyText(`${q.id}-bn`, q.sampleBn)}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        {copiedKey === `${q.id}-bn` ? 'কপি হয়েছে!' : 'কপি করুন'}
                      </button>
                    </div>
                    <p className="text-ink/90">{q.sampleBn}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="max-w-3xl space-y-10">
          {INTERVIEW_BLOCKS.map((b) => (
            <BlockView key={b.id} b={b} />
          ))}
          <FaqView items={INTERVIEW_FAQ} heading="ইন্টারভিউ সংক্রান্ত সাধারণ প্রশ্ন (FAQ)" />
          <section id="tools">
            <h2 className="text-2xl sm:text-3xl">আরও ক্যারিয়ার টুলস ও গাইড</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {INTERVIEW_LINKS.map((l) => (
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
          updated={INTERVIEW_UPDATED}
          checked={INTERVIEW_UPDATED}
          author={INTERVIEW_AUTHOR}
          lines={['নমুনা উত্তরগুলো কাঠামো বোঝার জন্য; ইন্টারভিউ বোর্ডে আপনার আসল অভিজ্ঞতা ও তথ্য ব্যবহার করুন।']}
        />
      </div>
    </>
  );
}
