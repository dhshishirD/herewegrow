import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { COMPANIES, INDUSTRIES, BENCHMARKS, SALARY_BLOCKS, SALARY_FAQ, SALARY_LINKS, SALARY_PATH, SALARY_SEO, SALARY_SOURCES, SALARY_UPDATED, TRAINEE_ROWS } from './salaryPage';
import { salaryPage } from './salaryHtml';
import { seoPagePaths, sitemapXml } from '../scripts/seo';
import { TEMPLATES } from './templates';
import { GUIDES } from './guides';

const page = salaryPage();
const text = page.body.replace(/<[^>]+>/g, ' ');

describe('/top-companies-salary-bangladesh', () => {
  it('has a title of at most 60 and a description of 70-155 characters', () => {
    expect(SALARY_SEO.title.length).toBeLessThanOrEqual(60);
    expect(SALARY_SEO.description.length).toBeLessThanOrEqual(155);
    expect(SALARY_SEO.description.length).toBeGreaterThanOrEqual(70);
  });
  it('has one h1, several h2 and no broken values', () => {
    expect((page.body.match(/<h1>/g) ?? []).length).toBe(1);
    expect((page.body.match(/<h2>/g) ?? []).length).toBeGreaterThanOrEqual(8);
    expect(page.body).not.toMatch(/undefined|NaN|\[object/);
    expect(new Set(SALARY_BLOCKS.map((b) => b.id)).size).toBe(SALARY_BLOCKS.length);
    expect(SALARY_FAQ.length).toBeGreaterThanOrEqual(5);
  });
  it('ranks the trainee programmes by stated salary, then by the salary after confirmation', () => {
    const key = (r: (typeof TRAINEE_ROWS)[number]) => r.during * 1e7 + (r.after ?? 0);
    const sorted = [...TRAINEE_ROWS].sort((x, y) => key(y) - key(x));
    expect(TRAINEE_ROWS.map((r) => r.org)).toEqual(sorted.map((r) => r.org));
    for (const r of TRAINEE_ROWS) if (r.after !== null) expect(r.after).toBeGreaterThan(r.during);
  });
  it('shows the published figures and no invented ones', () => {
    expect(text).toContain('১,০০,০০০ টাকা');
    expect(text).toContain('১,১৫,৫০০ টাকা');
    expect(text).toContain('৯৭,৪৮৩ টাকা');
    expect(text).toContain('৮৫,০০০ টাকা');
    expect(text).toContain('অনুমান করে সংখ্যা');
    expect(page.body).not.toMatch(/Square[^<]*৳|Beximco[^<]*৳|ACI[^<]*৳/);
  });
  it('lists every company once in the HTML and invents no figure for companies without a source', () => {
    expect(new Set(COMPANIES.map((c) => c.id)).size).toBe(COMPANIES.length);
    for (const c of COMPANIES) {
      expect(INDUSTRIES).toContain(c.industry);
      expect(page.body, c.name).toContain(c.name);
      if (c.level !== 'official') expect(c.during, c.name).toBeUndefined();
      if (c.level === 'official') expect(c.during, c.name).toBeGreaterThan(0);
    }
    for (const b of BENCHMARKS) expect(b.lo).toBeLessThan(b.hi);
    expect(JSON.stringify(COMPANIES)).not.toMatch(/IDCOL/);
  });
  it('uses WebPage, FAQPage and BreadcrumbList JSON-LD only', () => {
    expect(page.jsonLd.map((x) => (x as { '@type': string })['@type'])).toEqual(['WebPage', 'FAQPage', 'BreadcrumbList']);
    expect(JSON.stringify(page.jsonLd)).not.toMatch(/aggregateRating/);
  });
  it('lists sources with real links and every block that quotes a source has a date', () => {
    expect(SALARY_SOURCES.length).toBeGreaterThanOrEqual(4);
    for (const s of SALARY_SOURCES) expect(s.url).toMatch(/^https:\/\//);
    for (const b of SALARY_BLOCKS.filter((x) => x.source)) expect(b.source!.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('links only to pages that exist', () => {
    const blog = readdirSync('content/blog').filter((f) => f.endsWith('.md')).map((f) => `/blog/${f.replace(/\.md$/, '')}`);
    const known = new Set([...seoPagePaths(), ...TEMPLATES.map((t) => `/templates/${t.id}`), ...GUIDES.map((g) => `/guides/${g.slug}`), ...blog]);
    for (const l of SALARY_LINKS) expect(known.has(l.href), l.href).toBe(true);
    for (const m of page.body.matchAll(/href="(\/[^"#?]*)"/g)) expect(known.has(m[1]), m[1]).toBe(true);
    expect(existsSync('shared/salaryPage.ts')).toBe(true);
  });
  it('is in the sitemap once with the content date', () => {
    const hits = sitemapXml().match(new RegExp(`<loc>https://herewegrow.pro${SALARY_PATH}</loc><lastmod>${SALARY_UPDATED}</lastmod>`, 'g')) ?? [];
    expect(hits.length).toBe(1);
  });
});
