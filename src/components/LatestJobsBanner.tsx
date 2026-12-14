import { useEffect, useState } from 'react';
import { JOB_FILTER_PILLS, sectorLabel, type CircularSummary } from '../../shared/circularPage';
import { useLang } from '../lib/lang';
import { Link } from '../lib/router';

export function LatestJobsBanner({ limit = 3, compact = false }: { limit?: number; compact?: boolean }) {
  const { t, lang } = useLang();
  const [jobs, setJobs] = useState<CircularSummary[]>([]);

  useEffect(() => {
    let live = true;
    void fetch('/api/jobs/latest')
      .then((r) => r.json() as Promise<{ ok?: boolean; jobs?: CircularSummary[] }>)
      .then((d) => {
        if (live && d?.ok && Array.isArray(d.jobs)) setJobs(d.jobs.slice(0, limit));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [limit]);

  return (
    <aside
      aria-label={t({ en: 'Latest verified job circulars', bn: 'সর্বশেষ যাচাইকৃত চাকরির বিজ্ঞপ্তি' })}
      className={compact ? 'my-8 rounded-2xl border border-line bg-paper p-5' : 'wrap my-10'}
    >
      <div className={compact ? '' : 'rounded-2xl border border-line bg-paper p-6'}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gold">
              {t({ en: 'Verified BD Job Notices', bn: 'যাচাইকৃত চাকরির বিজ্ঞপ্তি' })}
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-ink sm:text-2xl">
              {t({ en: 'Currently open jobs you can apply to', bn: 'বর্তমানে চলমান চাকরির খবর ও আবেদন গাইড' })}
            </h2>
          </div>
          <a href="/jobs" className="font-display text-sm font-semibold text-leaf underline underline-offset-4">
            {t({ en: 'View all jobs', bn: 'সব চাকরি দেখুন' })} →
          </a>
        </div>

        <nav className="mt-3 flex flex-wrap gap-1.5" aria-label={t({ en: 'Job sectors', bn: 'চাকরির সেক্টর' })}>
          {JOB_FILTER_PILLS.filter((p) => p.id !== 'all').map((p) => (
            <a
              key={p.id}
              href={`/jobs?filter=${p.id}`}
              className="rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink transition hover:border-leaf hover:text-leaf"
            >
              {lang === 'bn' ? p.bn : p.label}
            </a>
          ))}
        </nav>

        {jobs.length > 0 && (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => {
              const initials =
                job.employer
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((w) => w[0]?.toUpperCase() ?? '')
                  .join('') || 'BD';
              return (
                <li key={job.slug}>
                  <a
                    href={`/jobs/${job.slug}`}
                    className="group flex h-full items-start gap-3 rounded-xl bg-white p-3.5 ring-1 ring-line transition hover:ring-leaf"
                  >
                    {job.logo_url ? (
                      <img
                        src={job.logo_url}
                        alt={`${job.employer} logo`}
                        loading="lazy"
                        className="h-9 w-9 shrink-0 rounded-lg border border-line bg-white object-contain p-1"
                      />
                    ) : (
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-leaf-dark text-xs font-bold text-white">
                        {initials}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-leaf-soft px-2 py-0.5 text-[11px] font-bold text-leaf-dark">
                        {job.deadline ? `${t({ en: 'Deadline', bn: 'শেষ তারিখ' })}: ${job.deadline}` : t({ en: 'Ongoing', bn: 'চলমান' })}
                      </span>
                      <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-leaf">
                        {lang === 'bn' ? job.title_bn : job.title_en}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {job.employer} · {lang === 'bn' ? sectorLabel(job.sector).bn : sectorLabel(job.sector).en}
                      </p>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-4 text-xs text-muted">
          {t({
            en: 'Want matching job offers in your profile? ',
            bn: 'আপনার পছন্দের সেক্টরের নতুন চাকরির খবর প্রোফাইলে পেতে ',
          })}
          <Link href="/account" className="font-semibold text-leaf underline underline-offset-2">
            {t({ en: 'Sign in free', bn: 'ফ্রিতে সাইন ইন করুন' })}
          </Link>
          {' · '}
          <Link href="/job-circular-bangladesh#job-alerts" className="font-semibold text-leaf underline underline-offset-2">
            {t({ en: '11-sector job alerts', bn: '১১ সেক্টরের জব অ্যালার্ট' })}
          </Link>
        </p>
      </div>
    </aside>
  );
}
