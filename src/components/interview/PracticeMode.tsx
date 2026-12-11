import { useEffect, useState } from 'react';
import { pickQuestions, summarize, type Rating } from '../../../shared/interviewLogic';
import type { InterviewQ } from '../../../shared/interviewTypes';
import { track } from '../../lib/track';

interface Props {
  pool: InterviewQ[];
  savedPool: InterviewQ[];
  onJumpToQuestion: (id: string) => void;
}

export function PracticeMode({ pool, savedPool, onJumpToQuestion }: Props) {
  const [count, setCount] = useState(5);
  const [secondsPerQ, setSecondsPerQ] = useState(90);
  const [useSaved, setUseSaved] = useState(false);

  const [session, setSession] = useState<InterviewQ[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(90);
  const [paused, setPaused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!session || finished || paused || timeLeft <= 0) return;
    const id = window.setInterval(() => setTimeLeft((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [session, finished, paused, timeLeft]);

  const activePool = useSaved && savedPool.length > 0 ? savedPool : pool;

  const start = () => {
    const picked = pickQuestions(activePool, Math.min(count, activePool.length));
    if (!picked.length) return;
    setSession(picked);
    setIdx(0);
    setTimeLeft(secondsPerQ);
    setPaused(false);
    setRevealed(false);
    setRatings({});
    setFinished(false);
    track('interview_practice_start', { count: picked.length, seconds: secondsPerQ });
  };

  const rateAndNext = (r: Rating) => {
    if (!session) return;
    const cur = session[idx];
    const nextRatings = { ...ratings, [cur.id]: r };
    setRatings(nextRatings);
    if (idx + 1 >= session.length) {
      setFinished(true);
      track('interview_practice_done', { total: session.length });
    } else {
      setIdx((i) => i + 1);
      setTimeLeft(secondsPerQ);
      setPaused(false);
      setRevealed(false);
    }
  };

  if (!session) {
    return (
      <section id="practice" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-gold">
              Mock Interview Timer · মক ইন্টারভিউ অনুশীলন
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl">Practice Mode: টাইমার ধরে উত্তর অনুশীলন করুন</h2>
            <p className="mt-2 text-base text-muted">
              আসল ইন্টারভিউয়ের মতো সময় ধরে জোরে উত্তর বলুন, তারপর টিপস ও নমুনা মিলিয়ে নিজেকে রেটিং দিন। সম্পূর্ণ আপনার ব্রাউজারে চলে।
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="pm-count" className="label">Questions · কয়টি প্রশ্ন</label>
            <select id="pm-count" className="field" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              <option value={3}>3 questions (~4 min)</option>
              <option value={5}>5 questions (~7 min)</option>
              <option value={10}>10 questions (~15 min)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pm-time" className="label">Timer per question · সময়</label>
            <select id="pm-time" className="field" value={secondsPerQ} onChange={(e) => setSecondsPerQ(Number(e.target.value))}>
              <option value={60}>60 seconds (Crisp)</option>
              <option value={90}>90 seconds (Standard)</option>
              <option value={120}>120 seconds (Detailed)</option>
            </select>
          </div>
          <div>
            <label htmlFor="pm-pool" className="label">Question source · প্রশ্নের উৎস</label>
            <select
              id="pm-pool"
              className="field"
              value={useSaved ? 'saved' : 'filtered'}
              onChange={(e) => setUseSaved(e.target.value === 'saved')}
            >
              <option value="filtered">Current filtered list ({pool.length})</option>
              <option value="saved" disabled={savedPool.length === 0}>
                My saved list ({savedPool.length})
              </option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={start} disabled={activePool.length === 0} className="btn btn-primary">
            Start mock interview · শুরু করুন
          </button>
          <span className="text-sm text-muted">100% private — nothing is recorded or uploaded.</span>
        </div>
      </section>
    );
  }

  if (finished) {
    const sum = summarize(session.map((q) => q.id), ratings);
    const revisitQs = session.filter((q) => sum.revisit.includes(q.id));
    return (
      <section id="practice" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <h2 className="text-2xl sm:text-3xl">Session complete · অনুশীলন সম্পন্ন</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-gold-soft p-4">
            <p className="text-sm font-medium text-gold">Nailed it · দারুণ</p>
            <p className="mt-1 text-3xl font-bold text-ink">{sum.nailed}</p>
          </div>
          <div className="rounded-xl bg-leaf-soft p-4">
            <p className="text-sm font-medium text-leaf">Okay · মোটামুটি</p>
            <p className="mt-1 text-3xl font-bold text-ink">{sum.okay}</p>
          </div>
          <div className="rounded-xl bg-mist p-4">
            <p className="text-sm font-medium text-alert">Need work · আরও অনুশীলন দরকার</p>
            <p className="mt-1 text-3xl font-bold text-ink">{sum.work}</p>
          </div>
        </div>

        {revisitQs.length > 0 && (
          <div className="mt-5">
            <h3 className="text-lg font-semibold">Questions to revisit · যেগুলো আবার দেখবেন</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {revisitQs.map((q) => (
                <li key={q.id}>
                  <button type="button" onClick={() => onJumpToQuestion(q.id)} className="font-semibold text-leaf hover:underline">
                    {q.q.en} ({q.q.bn})
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={start} className="btn btn-primary">Practice again · আবার শুরু করুন</button>
          <button type="button" onClick={() => setSession(null)} className="btn btn-quiet">Change settings</button>
        </div>
      </section>
    );
  }

  const cur = session[idx];
  const pct = Math.round(((idx + 1) / session.length) * 100);

  return (
    <section id="practice" className="scroll-mt-24 rounded-2xl border-2 border-leaf bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-muted">
          Question {idx + 1} of {session.length} ({pct}%)
        </span>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 font-display text-sm font-bold ${
              timeLeft <= 15 ? 'bg-alert text-white' : 'bg-leaf-soft text-leaf'
            }`}
          >
            {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => setPaused((p) => !p)} className="btn btn-quiet min-h-[36px] !px-3 !py-1 text-xs">
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" onClick={() => setSession(null)} className="btn btn-quiet min-h-[36px] !px-3 !py-1 text-xs">
            Exit
          </button>
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-ink">{cur.q.en}</h3>
      <p lang="bn" className="mt-1 text-lg text-muted">{cur.q.bn}</p>

      <div className="mt-4">
        {!revealed ? (
          <button type="button" onClick={() => setRevealed(true)} className="btn btn-quiet">
            Reveal tips &amp; sample answer · টিপস ও নমুনা দেখুন
          </button>
        ) : (
          <div className="space-y-3 rounded-xl border border-line bg-mist/60 p-4 text-sm">
            <p><strong>How to answer:</strong> {cur.how.en}</p>
            <p lang="bn" className="text-muted">{cur.how.bn}</p>
            <p className="border-t border-line pt-2"><strong>Sample (EN):</strong> {cur.sample.en}</p>
            <p lang="bn"><strong>নমুনা (বাংলা):</strong> {cur.sample.bn}</p>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Rate your answer &amp; continue:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={() => rateAndNext('nailed')} className="btn btn-primary min-h-[40px] text-sm">
            Nailed it · দারুণ
          </button>
          <button type="button" onClick={() => rateAndNext('okay')} className="btn btn-quiet min-h-[40px] text-sm">
            Okay · মোটামুটি
          </button>
          <button type="button" onClick={() => rateAndNext('work')} className="btn btn-quiet min-h-[40px] text-sm">
            Need work · আবার দেখব
          </button>
        </div>
      </div>
    </section>
  );
}
