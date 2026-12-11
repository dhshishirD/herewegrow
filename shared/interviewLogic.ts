// Pure logic for the interview hub. No React, no browser APIs, so every rule is unit-tested.

import type { Bi, InterviewQ, Level, QType, Sector } from './interviewTypes';

export type DisplayMode = 'both' | 'en' | 'bn';

export interface Filters {
  query: string;
  sector: Sector | 'all';
  type: QType | 'all';
  level: Level | 'all';
}

export const NO_FILTERS: Filters = { query: '', sector: 'all', type: 'all', level: 'all' };

export const isFiltering = (f: Filters) => f.query.trim() !== '' || f.sector !== 'all' || f.type !== 'all' || f.level !== 'all';

const norm = (s: string) => s.toLowerCase().normalize('NFC');
const biText = (b: Bi) => `${b.en} ${b.bn}`;

/** Everything a visitor might type to find a question, in both languages. */
export function searchText(q: InterviewQ): string {
  return norm([biText(q.q), biText(q.why), biText(q.how), biText(q.sample), ...q.mistakes.map(biText), ...q.followUps.map(biText)].join(' '));
}

/** Every typed word must appear somewhere in the question (so "bank salary" finds bank questions about salary). */
export function filterQuestions(all: readonly InterviewQ[], f: Filters): InterviewQ[] {
  const words = norm(f.query).split(/\s+/).filter(Boolean);
  return all.filter((q) => {
    if (f.sector !== 'all' && !q.sectors.includes(f.sector)) return false;
    if (f.type !== 'all' && q.type !== f.type) return false;
    if (f.level !== 'all' && !q.levels.includes(f.level)) return false;
    if (!words.length) return true;
    const hay = searchText(q);
    return words.every((w) => hay.includes(w));
  });
}

/** Small seeded generator so a practice session is repeatable in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Up to `n` distinct questions in a random order (Fisher-Yates). Never mutates the pool. */
export function pickQuestions(pool: readonly InterviewQ[], n: number, rand: () => number = Math.random): InterviewQ[] {
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, Math.max(0, n));
}

export type Rating = 'nailed' | 'okay' | 'work';

export interface SessionSummary { total: number; nailed: number; okay: number; work: number; revisit: string[] }

/** Totals for the end of a practice session. `revisit` lists the ids rated "need work", in the order asked. */
export function summarize(order: readonly string[], ratings: Readonly<Record<string, Rating>>): SessionSummary {
  const s: SessionSummary = { total: order.length, nailed: 0, okay: 0, work: 0, revisit: [] };
  for (const id of order) {
    const r = ratings[id];
    if (r === 'nailed') s.nailed++;
    else if (r === 'okay') s.okay++;
    else if (r === 'work') {
      s.work++;
      s.revisit.push(id);
    }
  }
  return s;
}

export const toggleId = (list: readonly string[], id: string): string[] => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** Keep only ids that still exist (a saved list must survive a question being removed later). */
export const keepKnown = (ids: readonly unknown[], known: ReadonlySet<string>): string[] => ids.filter((x): x is string => typeof x === 'string' && known.has(x));

// ---------- Answer builders ----------

const BN_RANGE = /[\u0980-\u09FF]/;
const wordsOf = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** Words in a mixed Bangla/English text. */
export const wordCount = (s: string) => wordsOf(s).length;

/** Spoken length at a calm interview pace (about 130 words a minute), rounded up to whole seconds. */
export const speakingSeconds = (s: string, wpm = 130) => Math.ceil((wordCount(s) / wpm) * 60);

/** One clean sentence from what the user typed: trimmed, one full stop, first Latin letter capitalised. */
export function sentence(raw: string): string {
  const t = raw.trim().replace(/[\s.,;:!?।]+$/u, '').replace(/\s+/g, ' ');
  if (!t) return '';
  const first = t[0];
  const cased = BN_RANGE.test(first) ? t : first.toUpperCase() + t.slice(1);
  return `${cased}${BN_RANGE.test(t.slice(-1)) ? '।' : '.'}`;
}

export interface IntroParts { present: string; past: string; future: string }
export interface StarParts { situation: string; task: string; action: string; result: string }

const join = (parts: string[]) => parts.map(sentence).filter(Boolean).join(' ');

/** "Present, past, future" answer to "Tell me about yourself". We only tidy and order what the user wrote; we add no facts. */
export const buildIntro = (p: IntroParts) => join([p.present, p.past, p.future]);

/** STAR answer in the order an interviewer expects. Again: only the user's own words. */
export const buildStar = (p: StarParts) => join([p.situation, p.task, p.action, p.result]);

export const hasAny = (p: Record<string, string>) => Object.values(p).some((v) => v.trim() !== '');

/** Which of a builder's fields are still empty (to nudge, never to block). */
export const missingFields = <T extends Record<string, string>>(p: T): (keyof T)[] => (Object.keys(p) as (keyof T)[]).filter((k) => p[k].trim() === '');

// ---------- Printable prep sheet ----------

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A self-contained printable page of the saved questions. Used in a new window, so it never depends on the site's CSS. */
export function prepSheetHtml(qs: readonly InterviewQ[], notes: Readonly<Record<string, string>>, mode: DisplayMode, date: string): string {
  const one = (b: Bi) => (mode === 'both' ? `${esc(b.en)}<br><span lang="bn">${esc(b.bn)}</span>` : esc(mode === 'en' ? b.en : b.bn));
  const items = qs
    .map((q, i) => {
      const note = (notes[q.id] ?? '').trim();
      return `<section><h2>${i + 1}. ${one(q.q)}</h2><p class="k">How to answer</p><p>${one(q.how)}</p><p class="k">Sample (template: replace the [brackets] with your facts)</p><p>${one(q.sample)}</p>${note ? `<p class="k">My notes</p><p>${esc(note).replace(/\n/g, '<br>')}</p>` : ''}</section>`;
    })
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>My interview prep sheet</title><style>body{font:14px/1.55 system-ui,"Noto Sans Bengali","Hind Siliguri",sans-serif;color:#0b1a33;max-width:760px;margin:24px auto;padding:0 16px}h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:18px 0 4px}p{margin:4px 0}.k{font-weight:700;color:#1d5bd8;font-size:12px;text-transform:uppercase;letter-spacing:.04em;margin-top:8px}.m{color:#51607a;font-size:12px}section{break-inside:avoid;border-top:1px solid #e2e8f2;padding-bottom:6px}</style></head><body><h1>My interview prep sheet</h1><p class="m">${esc(date)} · ${qs.length} question${qs.length === 1 ? '' : 's'} · herewegrow.pro/interview-questions-bangladesh</p>${items}</body></html>`;
}
