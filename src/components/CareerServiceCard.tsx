import { SUPPORT_WHATSAPP_DISPLAY } from '../../shared/catalog';
import { useLang } from '../lib/lang';
import { Link } from '../lib/router';
import { tracker } from '../lib/track';
import { whatsappLink } from '../lib/whatsapp';

interface Props {
  context: string;
  where: string;
  className?: string;
}

export function CareerServiceCard({ context, where, className = '' }: Props) {
  const { t } = useLang();
  const waHref = whatsappLink(
    `Hello HereWeGrow, I saw "${context}" and want personal help with my CV, career service, or matching jobs.`,
  );

  return (
    <section
      aria-label={t({ en: 'Personal CV & Job Service and Free Job Alerts', bn: 'পার্সোনাল সিভি ও জব সার্ভিস এবং ফ্রি অ্যালার্ট' })}
      className={`rounded-2xl bg-gradient-to-br from-[#0b1f3f] to-[#123769] p-6 text-white shadow-lg sm:p-8 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#fcd34d]">
          {t({ en: 'Career Solutions · Personal Service & Free Alerts', bn: 'Career Solutions · পার্সোনাল সার্ভিস ও ফ্রি অ্যালার্ট' })}
        </span>
      </div>
      <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
        {t({
          en: 'Personal CV Writing, Job Search & Career Prep — All in One Place',
          bn: 'আপনার সিভি, চাকরি খোঁজা ও ক্যারিয়ার প্রস্তুতি — একসাথে',
        })}
      </h2>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-xl border border-white/20 bg-white/10 p-5">
          <div>
            <strong className="block font-display text-base font-bold text-[#fcd34d]">
              {t({ en: 'Free Job Alerts & Guides (Subscriptions)', bn: 'ফ্রি জব অ্যালার্ট ও গাইড (Subscriptions)' })}
            </strong>
            <p className="mt-1.5 text-sm leading-relaxed text-white/90">
              {t({
                en: 'Get verified circulars in your preferred sector, step-by-step apply guides, and profile updates completely free.',
                bn: 'পছন্দের সেক্টরে নতুন ভেরিফায়েড সার্কুলার, আবেদন গাইড ও প্রোফাইল আপডেট একদম ফ্রিতে পান।',
              })}
            </p>
          </div>
          <div className="mt-4">
            <Link
              href="/job-circular-bangladesh#job-alerts"
              onClick={() => tracker.event('career_cta_click', { where, action: 'free_alerts' })}
              className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-[#0b1f3f] transition hover:bg-[#f1f5f9]"
            >
              {t({ en: 'Turn On Free Alerts →', bn: 'ফ্রি অ্যালার্ট চালু করুন →' })}
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#22c55e]/40 bg-white/10 p-5">
          <div>
            <strong className="block font-display text-base font-bold text-[#86efac]">
              {t({ en: 'Personal CV & Job Service (Paid · WhatsApp)', bn: 'পার্সোনাল সিভি ও জব সার্ভিস (Paid · WhatsApp)' })}
            </strong>
            <p className="mt-1.5 text-sm leading-relaxed text-white/90">
              {t({
                en: 'Expert-written ATS CV, cover letter, BDJobs/LinkedIn setup, and personal job-matching service tailored to your target roles.',
                bn: 'এক্সপার্টের হাতে ATS CV, কভার লেটার, প্রোফাইল সেটআপ এবং আপনার জন্য সঠিক চাকরি খুঁজে দেওয়ার পার্সোনাল সার্ভিস।',
              })}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => tracker.event('career_cta_click', { where, action: 'whatsapp' })}
              className="inline-flex items-center justify-center rounded-lg bg-[#22c55e] px-4 py-2.5 text-sm font-bold text-[#052e16] transition hover:bg-[#4ade80]"
            >
              {t({
                en: `Order on WhatsApp (${SUPPORT_WHATSAPP_DISPLAY}) ↗`,
                bn: `WhatsApp-এ অর্ডার করুন (${SUPPORT_WHATSAPP_DISPLAY}) ↗`,
              })}
            </a>
            <Link
              href="/services"
              onClick={() => tracker.event('career_cta_click', { where, action: 'services' })}
              className="inline-flex items-center justify-center rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {t({ en: 'View Packages', bn: 'প্যাকেজ দেখুন' })}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
