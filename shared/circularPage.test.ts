import { describe, expect, it } from 'vitest';
import { isCircularClosed, isIndexableCircular, jobsSitemapXml, renderCircularPage, type CircularRow } from './circularPage';

const sample = (over: Partial<CircularRow> = {}): CircularRow => ({
  id: 'c1',
  slug: 'brac-bank-mto-2026',
  title_bn: 'ম্যানেজমেন্ট ট্রেইনি অফিসার (MTO)',
  title_en: 'Management Trainee Officer (MTO)',
  employer: 'BRAC Bank PLC',
  sector: 'bank-private',
  vacancies: 'Not stated in circular',
  salary_text: 'BDT 60,000/month (est.)',
  education: 'Bachelor/Masters with minimum CGPA 3.00',
  experience: 'Fresher',
  age_cutoff: 'Max 30 years on 2026-12-31',
  deadline: '2026-12-31',
  location: 'Dhaka / Anywhere in Bangladesh',
  official_url: 'https://www.bracbank.com/en/career',
  apply_url: 'https://www.bracbank.com/en/career',
  how_to_apply: 'Visit BRAC Bank Career Portal\nCreate profile and upload ATS CV',
  skills_json: '["Analytical ability","MS Excel","Communication"]',
  documents_json: '["ATS CV (PDF)","Passport Photo"]',
  cv_preset: 'banking',
  status: 'active',
  created_at: 1765584000000,
  updated_at: 1765584000000,
  closed_at: null,
  ...over,
});

describe('circularPage SEO & closed-job lifecycle', () => {
  it('renders JobPosting JSON-LD when active and deadline >= today', () => {
    const html = renderCircularPage(sample(), [], '2026-12-14');
    expect(isCircularClosed(sample(), '2026-12-14')).toBe(false);
    expect(html).toContain('"@type":"JobPosting"');
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('Open · শেষ তারিখ: 2026-12-31');
    expect(html).toContain('নিয়োগ বিজ্ঞপ্তি');
    expect(html).not.toContain('baseSalary');

    const unstatedSalary = renderCircularPage(sample({ salary_text: 'Not stated in circular' }), [], '2026-12-14');
    expect(unstatedSalary).toContain('/top-companies-salary-bangladesh');
    expect(unstatedSalary).toContain('"employmentType":"FULL_TIME"');
    expect(unstatedSalary).toContain('"addressRegion":"Dhaka Division"');
    expect(unstatedSalary).toContain('"postalCode":"1000"');
    expect(unstatedSalary).toContain('"streetAddress"');

    const statedSalary = renderCircularPage(sample({ salary_text: 'BDT 22,000 - 53,060 (Grade 9)' }), [], '2026-12-14');
    expect(statedSalary).toContain('"baseSalary"');
    expect(statedSalary).toContain('"minValue":22000');
    expect(statedSalary).toContain('"maxValue":53060');
  });

  it('keeps 200-ready page without JobPosting JSON-LD when closed or expired, showing related active jobs', () => {
    const expired = sample({ deadline: '2026-12-01' });
    const related = [{ slug: 'city-bank-mto', title_bn: 'সিটি ব্যাংক MTO', title_en: 'MTO', employer: 'City Bank', sector: 'bank-private', deadline: '2026-12-25', vacancies: '10', status: 'active' as const, updated_at: 1765584000000 }];
    const html = renderCircularPage(expired, related, '2026-12-14');
    expect(isCircularClosed(expired, '2026-12-14')).toBe(true);
    expect(isIndexableCircular(expired, '2026-12-14')).toBe(false);
    expect(html).not.toContain('"@type":"JobPosting"');
    expect(html).toContain('<meta name="robots" content="noindex, follow" />');
    expect(html).toContain('"@type":"Article"');
    expect(html).toContain('Closed (2026-12-01)');
    expect(html).toContain('/jobs/city-bank-mto');
  });

  it('marks unenriched thin stubs and non-BD circulars as non-indexable', () => {
    const thin = sample({ overview: '', education: 'See official circular', salary_text: 'Not stated in circular' });
    expect(isIndexableCircular(thin, '2026-12-14')).toBe(false);
    expect(renderCircularPage(thin, [], '2026-12-14')).toContain('<meta name="robots" content="noindex, follow" />');

    const kenya = sample({ location: 'Nairobi, Kenya' });
    expect(isIndexableCircular(kenya, '2026-12-14')).toBe(false);
  });

  it('builds /sitemap-jobs.xml', () => {
    const xml = jobsSitemapXml([sample()]);
    expect(xml).toContain('https://herewegrow.pro/jobs</loc>');
    expect(xml).toContain('https://herewegrow.pro/jobs/brac-bank-mto-2026</loc>');
  });
});
