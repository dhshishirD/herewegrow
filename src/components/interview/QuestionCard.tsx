import { useState } from 'react';
import { LEVEL_LABELS, SECTOR_LABELS, TYPE_LABELS, type InterviewQ } from '../../../shared/interviewTypes';
import type { DisplayMode } from '../../../shared/interviewLogic';
import { track } from '../../lib/track';

interface Props {
  q: InterviewQ;
  index: number;
  mode: DisplayMode;
  saved: boolean;
  onToggleSave: (id: string) => void;
  defaultOpen?: boolean;
}

export function QuestionCard({ q, index, mode, saved, onToggleSave, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState<'en' | 'bn' | 'link' | null>(null);

  const copy = (kind: 'en' | 'bn' | 'link', text: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(kind);
      track('interview_copy', { id: q.id, kind });
      setTimeout(() => setCopied((c) => (c === kind ? null : c)), 1600);
    });
  };

  const showEn = mode === 'both' || mode === 'en';
  const showBn = mode === 'both' || mode === 'bn';

  return (
    <article id={`q-${q.id}`} className="scroll-mt-24 rounded-2xl border border-line bg-white transition hover:border-leaf/40">
      <div className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-[44px] flex-1 items-start gap-3 text-left"
        >
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-leaf-soft font-display text-xs font-bold text-leaf">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="rounded-full bg-mist px-2 py-0.5 font-medium text-ink">{TYPE_LABELS[q.type].en}</span>
              {q.sectors.slice(0, 3).map((s) => (
                <span key={s} className="rounded-full border border-line px-2 py-0.5 text-muted">
                  {SECTOR_LABELS[s].en}
                </span>
              ))}
              {q.levels.length === 1 && (
                <span className="rounded-full bg-gold-soft px-2 py-0.5 font-medium text-gold">{LEVEL_LABELS[q.levels[0]].en}</span>
              )}
            </div>
            {showEn && <h3 className="mt-1.5 text-lg font-bold text-ink">{q.q.en}</h3>}
            {showBn && (
              <p lang="bn" className={`${showEn ? 'mt-0.5 text-base text-muted' : 'mt-1.5 text-lg font-bold text-ink'}`}>
                {q.q.bn}
              </p>
            )}
          </div>
          <span aria-hidden="true" className="ml-2 shrink-0 text-2xl leading-none text-leaf">
            {open ? '−' : '+'}
          </span>
        </button>
      </div>

      {open && (
        <div className="space-y-4 border-t border-line px-4 pb-5 pt-4 sm:px-5">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-mist/70 p-3.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-leaf">Why they ask · কেন জিজ্ঞেস করেন</p>
              {showEn && <p className="mt-1 text-ink">{q.why.en}</p>}
              {showBn && <p lang="bn" className="mt-1 text-muted">{q.why.bn}</p>}
            </div>
            <div className="rounded-xl bg-mist/70 p-3.5 text-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-leaf">How to answer · উত্তর দেওয়ার কাঠামো</p>
              {showEn && <p className="mt-1 text-ink">{q.how.en}</p>}
              {showBn && <p lang="bn" className="mt-1 text-muted">{q.how.bn}</p>}
            </div>
          </div>

          <div className={`grid gap-3 ${mode === 'both' ? 'md:grid-cols-2' : ''}`}>
            {showEn && (
              <div className="rounded-xl border border-line bg-paper p-3.5 text-sm">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <strong className="text-xs uppercase tracking-wide text-muted">English Template</strong>
                  <button type="button" onClick={() => copy('en', q.sample.en)} className="text-xs font-semibold text-leaf hover:underline">
                    {copied === 'en' ? 'Copied!' : 'Copy EN'}
                  </button>
                </div>
                <p className="leading-relaxed text-ink">{q.sample.en}</p>
              </div>
            )}
            {showBn && (
              <div className="rounded-xl border border-line bg-paper p-3.5 text-sm">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <strong className="text-xs uppercase tracking-wide text-muted">বাংলা নমুনা</strong>
                  <button type="button" onClick={() => copy('bn', q.sample.bn)} className="text-xs font-semibold text-leaf hover:underline">
                    {copied === 'bn' ? 'কপি হয়েছে!' : 'কপি করুন'}
                  </button>
                </div>
                <p lang="bn" className="leading-relaxed text-ink">{q.sample.bn}</p>
              </div>
            )}
          </div>

          <div className="grid gap-3 text-sm md:grid-cols-2">
            <div>
              <p className="font-semibold text-alert">Mistakes to avoid · যে ভুল এড়াবেন</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                {q.mistakes.map((m) => (
                  <li key={m.en}>
                    {showEn && <span>{m.en}</span>}
                    {mode === 'both' && ' — '}
                    {showBn && <span lang="bn">{m.bn}</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-ink">Likely follow-ups · পরের সম্ভাব্য প্রশ্ন</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                {q.followUps.map((f) => (
                  <li key={f.en}>
                    {showEn && <span>{f.en}</span>}
                    {mode === 'both' && ' — '}
                    {showBn && <span lang="bn">{f.bn}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleSave(q.id);
                  track('interview_save', { id: q.id, saved: !saved ? 1 : 0 });
                }}
                className={`btn min-h-[38px] !px-3 !py-1.5 text-sm ${saved ? 'btn-primary' : 'btn-quiet'}`}
              >
                {saved ? '✓ Saved to prep list' : '+ Save to prep list'}
              </button>
              <button
                type="button"
                onClick={() => copy('link', `${window.location.origin}/interview-questions-bangladesh#q-${q.id}`)}
                className="btn btn-quiet min-h-[38px] !px-3 !py-1.5 text-sm"
              >
                {copied === 'link' ? 'Link copied!' : 'Share link'}
              </button>
            </div>
            <span className="text-xs text-muted">Replace [brackets] with your own real facts</span>
          </div>
        </div>
      )}
    </article>
  );
}
