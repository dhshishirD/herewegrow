import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { FaqView, Foot, LINK } from '../components/seo/Blocks';
import { StickyBar } from '../components/seo/StickyBar';
import { QuestionCard } from '../components/interview/QuestionCard';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track } from '../lib/track';
import {
  filterQuestions,
  isFiltering,
  keepKnown,
  NO_FILTERS,
  prepSheetHtml,
  toggleId,
  type DisplayMode,
  type Filters,
} from '../../shared/interviewLogic';
import {
  ALL_QUESTIONS,
  BD_INTERVIEW_FORMATS,
  INTERVIEW_ANSWER,
  INTERVIEW_AUTHOR,
  INTERVIEW_FAQ,
  INTERVIEW_LINKS,
  INTERVIEW_PATH,
  INTERVIEW_SEO,
  INTERVIEW_UPDATED,
  MISTAKES_TABLE,
  PREP_CHECKLIST,
} from '../../shared/interviewPage';
import {
  LEVELS,
  LEVEL_LABELS,
  QTYPES,
  SECTORS,
  SECTOR_LABELS,
  TYPE_LABELS,
  type Level,
  type QType,
  type Sector,
} from '../../shared/interviewTypes';

const PracticeModeLazy = lazy(() => import('../components/interview/PracticeMode').then((m) => ({ default: m.PracticeMode })));
const AnswerBuildersLazy = lazy(() => import('../components/interview/AnswerBuilders').then((m) => ({ default: m.AnswerBuilders })));

const SAVED_KEY = 'hwg_iv_saved';
const CHECK_KEY = 'hwg_iv_check';
const KNOWN_IDS = new Set(ALL_QUESTIONS.map((q) => q.id));

const readIds = (key: string): string[] => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown[]).filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

const writeIds = (key: string, ids: string[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* ignore storage limits */
  }
};

/** /interview-questions-bangladesh: Interactive Bangladesh interview prep hub (42 Q&As, Practice Mode, Builders, BD Formats). */
export function InterviewPage() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [mode, setMode] = useState<DisplayMode>('both');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => keepKnown(readIds(SAVED_KEY), KNOWN_IDS));
  const [checkedIds, setCheckedIds] = useState<string[]>(() => readIds(CHECK_KEY));
  const [hashTarget, setHashTarget] = useState<string | null>(() =>
    typeof window !== 'undefined' && window.location.hash.startsWith('#q-') ? window.location.hash.slice(3) : null,
  );

  useEffect(() => {
    setPageMeta(INTERVIEW_SEO.title, INTERVIEW_SEO.description, INTERVIEW_PATH);
  }, []);

  const filtered = useMemo(() => filterQuestions(ALL_QUESTIONS, filters), [filters]);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const visible = useMemo(() => (savedOnly ? filtered.filter((q) => savedSet.has(q.id)) : filtered), [filtered, savedOnly, savedSet]);
  const savedPool = useMemo(() => ALL_QUESTIONS.filter((q) => savedSet.has(q.id)), [savedSet]);

  const onToggleSave = (id: string) => {
    const next = toggleId(savedIds, id);
    setSavedIds(next);
    writeIds(SAVED_KEY, next);
  };

  const onToggleCheck = (id: string) => {
    const next = toggleId(checkedIds, id);
    setCheckedIds(next);
    writeIds(CHECK_KEY, next);
  };

  const jumpToQuestion = (id: string) => {
    setSavedOnly(false);
    setFilters(NO_FILTERS);
    setHashTarget(id);
    window.setTimeout(() => {
      document.getElementById(`q-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const openPrintSheet = () => {
    const list = savedPool.length > 0 ? savedPool : visible.slice(0, 10);
    const html = prepSheetHtml(list, {}, mode, INTERVIEW_UPDATED);
    const win = window.open('', '_blank', 'noopener');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
      win.print();
    }
    track('interview_print_sheet', { count: list.length });
  };

  return (
    <>
      {/* Hero */}
      <section id="interview-hero" className="relative overflow-hidden bg-leaf-dark text-white">
        <div className="wrap py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-white">Interview Questions BD</li>
            </ol>
          </nav>

          <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-saffron">
                {ALL_QUESTIONS.length} Questions · Bangla + English · Free Practice Mode
              </p>
              <h1 className="mt-3 text-3xl text-white sm:text-5xl">{INTERVIEW_SEO.h1}</h1>
              <p lang="bn" className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                {INTERVIEW_ANSWER}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#practice" className="btn btn-primary !bg-saffron !text-ink hover:!bg-white">
                  Start mock interview · মক ইন্টারভিউ
                </a>
                <Link href="/builder" className="btn btn-quiet !border-white/30 !text-white hover:!border-white hover:!bg-white/10">
                  Build interview CV free
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs sm:p-5">
              <label htmlFor="hero-q-search" className="block text-sm font-semibold text-white">
                Search {ALL_QUESTIONS.length} questions · প্রশ্ন খুঁজুন
              </label>
              <input
                id="hero-q-search"
                type="search"
                value={filters.query}
                onChange={(e) => {
                  setFilters((f) => ({ ...f, query: e.target.value }));
                  document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }}
                placeholder="Type e.g. salary, KYC, fresher, বেতন, বিসিএস..."
                className="field mt-2 !border-white/20 !bg-white text-ink"
              />
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="self-center text-white/75">Quick jump:</span>
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ ...NO_FILTERS, level: 'fresher' });
                    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full bg-white/15 px-3 py-1 font-medium text-white hover:bg-white/25"
                >
                  Fresher
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ ...NO_FILTERS, sector: 'bank' });
                    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full bg-white/15 px-3 py-1 font-medium text-white hover:bg-white/25"
                >
                  Bank Viva
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilters({ ...NO_FILTERS, sector: 'govt' });
                    document.getElementById('explorer')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-full bg-white/15 px-3 py-1 font-medium text-white hover:bg-white/25"
                >
                  Govt / BCS
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Section Nav */}
      <nav aria-label="Page sections" className="sticky top-0 z-10 hidden border-b border-line bg-white/95 backdrop-blur-xs md:block">
        <div className="wrap flex items-center justify-between gap-4 py-2.5 text-sm font-medium">
          <div className="flex flex-wrap gap-5">
            <a href="#explorer" className="text-ink hover:text-leaf">Question Explorer ({ALL_QUESTIONS.length})</a>
            <a href="#practice" className="text-ink hover:text-leaf">Practice Mode</a>
            <a href="#builders" className="text-ink hover:text-leaf">Answer Builders</a>
            <a href="#formats" className="text-ink hover:text-leaf">BD Formats</a>
            <a href="#checklist" className="text-ink hover:text-leaf">Prep Checklist</a>
            <a href="#faq" className="text-ink hover:text-leaf">FAQ</a>
          </div>
          <button type="button" onClick={openPrintSheet} className="text-xs font-semibold text-leaf hover:underline">
            Print prep sheet ({savedPool.length || 'Top 10'})
          </button>
        </div>
      </nav>

      <div className="wrap space-y-12 py-8 sm:space-y-16 sm:py-12">
        {/* Question Explorer */}
        <section id="explorer" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl">Question Explorer · প্রশ্ন ও উত্তর খুঁজুন</h2>
              <p className="mt-1 text-base text-muted">
                সেক্টর, প্রশ্নের ধরন বা স্তর দিয়ে ফিল্টার করুন—প্রতিটি প্রশ্নে কেন জিজ্ঞেস করেন, কীভাবে উত্তর দেবেন ও বাংলা-ইংরেজি নমুনা রয়েছে।
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-line bg-white p-1 text-xs font-semibold">
              {(['both', 'en', 'bn'] as DisplayMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-lg px-3 py-1.5 transition ${mode === m ? 'bg-leaf text-white' : 'text-muted hover:text-ink'}`}
                >
                  {m === 'both' ? 'EN + বাংলা' : m === 'en' ? 'English' : 'বাংলা'}
                </button>
              ))}
            </div>
          </div>

          {/* Filter controls */}
          <div className="grid gap-3 rounded-2xl border border-line bg-mist/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="f-search" className="label">Keyword · শব্দ</label>
              <input
                id="f-search"
                type="search"
                className="field"
                value={filters.query}
                onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
                placeholder="Search EN or বাংলা..."
              />
            </div>
            <div>
              <label htmlFor="f-sector" className="label">Sector · সেক্টর</label>
              <select
                id="f-sector"
                className="field"
                value={filters.sector}
                onChange={(e) => setFilters((f) => ({ ...f, sector: e.target.value as Sector | 'all' }))}
              >
                <option value="all">All sectors · সব সেক্টর</option>
                {SECTORS.map((s) => (
                  <option key={s} value={s}>{SECTOR_LABELS[s].en} ({SECTOR_LABELS[s].bn})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-type" className="label">Type · ধরন</label>
              <select
                id="f-type"
                className="field"
                value={filters.type}
                onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as QType | 'all' }))}
              >
                <option value="all">All types · সব ধরন</option>
                {QTYPES.map((t) => (
                  <option key={t} value={t}>{TYPE_LABELS[t].en} ({TYPE_LABELS[t].bn})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-level" className="label">Level · স্তর</label>
              <select
                id="f-level"
                className="field"
                value={filters.level}
                onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value as Level | 'all' }))}
              >
                <option value="all">All levels · সব স্তর</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>{LEVEL_LABELS[l].en} ({LEVEL_LABELS[l].bn})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p aria-live="polite" className="font-medium text-muted">
              Showing <strong className="text-ink">{visible.length}</strong> of {ALL_QUESTIONS.length} questions
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSavedOnly((s) => !s)}
                className={`btn min-h-[38px] !px-3 !py-1.5 text-xs ${savedOnly ? 'btn-primary' : 'btn-quiet'}`}
              >
                Saved list ({savedIds.length})
              </button>
              <button type="button" onClick={openPrintSheet} className="btn btn-quiet min-h-[38px] !px-3 !py-1.5 text-xs">
                Print prep sheet
              </button>
              {(isFiltering(filters) || savedOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters(NO_FILTERS);
                    setSavedOnly(false);
                  }}
                  className="text-xs font-semibold text-leaf hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-2xl border border-line bg-white p-8 text-center">
              <p className="text-lg font-semibold text-ink">No matching questions found.</p>
              <p className="mt-1 text-sm text-muted">Try clearing one filter or searching with a shorter word.</p>
              <button
                type="button"
                onClick={() => {
                  setFilters(NO_FILTERS);
                  setSavedOnly(false);
                }}
                className="btn btn-primary mt-4"
              >
                Show all {ALL_QUESTIONS.length} questions
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((q, i) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  index={i}
                  mode={mode}
                  saved={savedSet.has(q.id)}
                  onToggleSave={onToggleSave}
                  defaultOpen={hashTarget === q.id || (i === 0 && !isFiltering(filters) && !savedOnly)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Practice Mode (lazy) */}
        <Suspense fallback={<div className="rounded-2xl border border-line bg-white p-6 text-muted">Loading practice mode…</div>}>
          <PracticeModeLazy pool={filtered} savedPool={savedPool} onJumpToQuestion={jumpToQuestion} />
        </Suspense>

        {/* Answer Builders (lazy) */}
        <Suspense fallback={<div className="rounded-2xl border border-line bg-white p-6 text-muted">Loading answer builders…</div>}>
          <AnswerBuildersLazy />
        </Suspense>

        {/* Bangladesh Interview Formats */}
        <section id="formats" className="scroll-mt-20 space-y-4">
          <h2 className="text-2xl sm:text-3xl">বাংলাদেশে ইন্টারভিউ কীভাবে হয় (সেক্টরভিত্তিক ধাপ)</h2>
          <p className="max-w-3xl text-base text-muted">
            প্রতিটি প্রতিষ্ঠানের নিয়ম আলাদা হতে পারে—চূড়ান্ত ধাপের জন্য সবসময় মূল জব সার্কুলার বা অ্যাডমিট কার্ড দেখুন।
          </p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BD_INTERVIEW_FORMATS.map((f) => (
              <div key={f.id} className="rounded-2xl border border-line bg-white p-5">
                <h3 className="text-lg font-bold text-ink">{f.title.en}</h3>
                <p lang="bn" className="text-sm font-medium text-leaf">{f.title.bn}</p>
                <p className="mt-3 text-sm"><strong className="text-ink">ধাপ:</strong> <span className="text-muted">{f.stages.bn}</span></p>
                <p className="mt-1.5 text-sm"><strong className="text-ink">মূল ফোকাস:</strong> <span className="text-muted">{f.focus.bn}</span></p>
                <p className="mt-2 text-xs text-muted">{f.note.bn}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Prep Checklist & Dress Code */}
        <section id="checklist" className="scroll-mt-20 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl">ইন্টারভিউ প্রস্তুতির চেকলিস্ট</h2>
              <span className="rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf">
                {checkedIds.length} / {PREP_CHECKLIST.length} ready
              </span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {PREP_CHECKLIST.map((item) => {
                const done = checkedIds.includes(item.id);
                return (
                  <li key={item.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3 hover:bg-mist/50">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => onToggleCheck(item.id)}
                        className="mt-1 h-4 w-4 accent-leaf"
                      />
                      <span className={`text-sm ${done ? 'text-muted line-through' : 'text-ink'}`}>
                        <strong className="block font-medium">{item.text.en}</strong>
                        <span lang="bn" className="text-muted">{item.text.bn}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-mist/70 p-5">
              <h3 className="text-xl font-bold">পোশাক ও উপস্থিতি (Dress Code)</h3>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink/90">
                <li>কর্পোরেট ও ব্যাংক: ফরমাল শার্ট-প্যান্ট, পরিপাটি জুতা; কিংবা মার্জিত সালোয়ার-কামিজ বা ফরমাল শাড়ি।</li>
                <li>রঙ: সাদা, হালকা নীল বা নেভি—উজ্জ্বল পার্টি রঙ এড়িয়ে চলুন।</li>
                <li>সময়: অফিসে ১৫ মিনিট আগে পৌঁছান; অনলাইনে ১০ মিনিট আগে মাইক ও হটস্পট টেস্ট করুন।</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="text-xl font-bold">বেতন নিয়ে প্রশ্ন? (Salary Range)</h3>
              <p className="mt-2 text-sm text-muted">
                ইন্টারভিউয়ের আগে বাংলাদেশের ব্যাংক, কর্পোরেট ও ফ্রেশার বেতনের বাজারদর দেখে নিন:
              </p>
              <Link href="/top-companies-salary-bangladesh" className="btn btn-quiet mt-3 w-full text-sm">
                ফ্রেশার বেতন গাইড ২০২৬ দেখুন →
              </Link>
            </div>
          </div>
        </section>

        {/* Mistakes Table */}
        <section id="mistakes" className="scroll-mt-20 max-w-3xl space-y-3">
          <h2 className="text-2xl sm:text-3xl">ইন্টারভিউতে সাধারণ ভুল ও সঠিক উপায়</h2>
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[30rem] text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b border-line bg-mist">
                  {MISTAKES_TABLE.head.map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold text-ink">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MISTAKES_TABLE.rows.map((r) => (
                  <tr key={r[0]} className="border-b border-line align-top last:border-b-0">
                    <td className="px-4 py-3 text-alert">{r[0]}</td>
                    <td className="px-4 py-3 text-ink">{r[1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <FaqView items={INTERVIEW_FAQ} heading="ইন্টারভিউ সংক্রান্ত সাধারণ প্রশ্ন (FAQ)" />

        <section id="tools" className="max-w-3xl">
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

        <Foot
          updated={INTERVIEW_UPDATED}
          checked={INTERVIEW_UPDATED}
          author={INTERVIEW_AUTHOR}
          lines={['নমুনা উত্তরগুলো কাঠামো বোঝার জন্য; ইন্টারভিউ বোর্ডে আপনার আসল অভিজ্ঞতা ও তথ্য ব্যবহার করুন।']}
        />
      </div>

      <StickyBar
        heroId="interview-hero"
        kind="interview"
        primary={{ label: 'Build CV free', href: '/builder' }}
        secondary={{ label: 'Mock interview', href: '#practice' }}
      />
    </>
  );
}
