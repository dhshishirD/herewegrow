import { describe, expect, it } from 'vitest';
import { interviewPage } from './interviewHtml';
import { buildIntro, buildStar, filterQuestions, mulberry32, NO_FILTERS, pickQuestions, prepSheetHtml, speakingSeconds, summarize } from './interviewLogic';
import { ALL_QUESTIONS, INTERVIEW_PATH, INTERVIEW_SEO } from './interviewPage';

describe('/interview-questions-bangladesh', () => {
  it('has >= 40 questions with unique ids', () => {
    expect(ALL_QUESTIONS.length).toBeGreaterThanOrEqual(40);
    const ids = new Set(ALL_QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(ALL_QUESTIONS.length);
  });

  it('title <= 60 and description <= 155 characters', () => {
    expect([...INTERVIEW_SEO.title].length).toBeLessThanOrEqual(60);
    expect([...INTERVIEW_SEO.description].length).toBeLessThanOrEqual(155);
  });

  it('prerenders WebPage, ItemList, FAQPage and BreadcrumbList JSON-LD with all questions', () => {
    const p = interviewPage();
    expect(p.path).toBe(INTERVIEW_PATH);
    expect(p.jsonLd.map((x) => (x as { '@type': string })['@type'])).toEqual(['WebPage', 'ItemList', 'FAQPage', 'BreadcrumbList']);
    for (const q of ALL_QUESTIONS) expect(p.body).toContain(`id="q-${q.id}"`);
    for (const href of ['/builder', '/tools/cv-checker', '/blog/tell-me-about-yourself', '/job-circular-bangladesh']) {
      expect(p.body).toContain(`href="${href}"`);
    }
  });

  it('filters questions by sector, type, level and bilingual query', () => {
    expect(filterQuestions(ALL_QUESTIONS, NO_FILTERS).length).toBe(ALL_QUESTIONS.length);
    const bank = filterQuestions(ALL_QUESTIONS, { ...NO_FILTERS, sector: 'bank' });
    expect(bank.length).toBeGreaterThan(5);
    expect(bank.every((q) => q.sectors.includes('bank'))).toBe(true);
    const kyc = filterQuestions(ALL_QUESTIONS, { ...NO_FILTERS, query: 'kyc' });
    expect(kyc.map((q) => q.id)).toContain('what-is-kyc');
    const bn = filterQuestions(ALL_QUESTIONS, { ...NO_FILTERS, query: 'বেতন' });
    expect(bn.length).toBeGreaterThan(0);
  });

  it('picks repeatable practice questions and summarizes ratings', () => {
    const a = pickQuestions(ALL_QUESTIONS, 5, mulberry32(42));
    const b = pickQuestions(ALL_QUESTIONS, 5, mulberry32(42));
    expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));
    expect(new Set(a.map((x) => x.id)).size).toBe(5);
    expect(summarize(['a', 'b', 'c'], { a: 'nailed', b: 'work', c: 'okay' })).toEqual({
      total: 3,
      nailed: 1,
      okay: 1,
      work: 1,
      revisit: ['b'],
    });
  });

  it('builds intro and STAR answers without inventing facts and formats printable prep sheet', () => {
    const intro = buildIntro({ present: 'i am a BBA graduate', past: 'i interned at BRAC', future: 'i want to grow in finance' });
    expect(intro).toBe('I am a BBA graduate. I interned at BRAC. I want to grow in finance.');
    expect(speakingSeconds(intro)).toBeGreaterThan(0);
    const star = buildStar({ situation: 'sales dropped', task: 'recover leads', action: 'called 30 clients', result: 'recovered 10 accounts' });
    expect(star).toBe('Sales dropped. Recover leads. Called 30 clients. Recovered 10 accounts.');
    const sheet = prepSheetHtml(ALL_QUESTIONS.slice(0, 2), { [ALL_QUESTIONS[0].id]: 'Mention tally' }, 'both', '2026-12-12');
    expect(sheet).toContain('Mention tally');
    expect(sheet).toContain(ALL_QUESTIONS[0].q.en);
  });
});
