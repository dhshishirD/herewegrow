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

  it('marks unenriched thin stubs, anonymous orgs, UI chrome, and foreign UN circulars as non-indexable', () => {
    const thin = sample({ overview: '', education: 'See official circular', salary_text: 'Not stated in circular' });
    expect(isIndexableCircular(thin, '2026-12-14')).toBe(false);
    expect(renderCircularPage(thin, [], '2026-12-14')).toContain('<meta name="robots" content="noindex, follow" />');
    expect(renderCircularPage(thin, [], '2026-12-14')).not.toContain('"@type":"JobPosting"');

    const kenya = sample({ location: 'Nairobi, Kenya' });
    expect(isIndexableCircular(kenya, '2026-12-14')).toBe(false);

    const yemenWithBdLoc = sample({ title_en: 'Chief Supply (P-4), Aden, Yemen, MENA', location: 'Bangladesh' });
    expect(isIndexableCircular(yemenWithBdLoc, '2026-12-14')).toBe(false);

    const anon = sample({ employer: 'A reputed life insurance company' });
    expect(isIndexableCircular(anon, '2026-12-14')).toBe(false);

    const chrome = sample({ title_en: 'Show Less' });
    expect(isIndexableCircular(chrome, '2026-12-14')).toBe(false);

    const brazilUrl = sample({
      title_en: 'Individual Consultancy Services (LTA)',
      official_url: 'https://jobs.unicef.org/jobs/lta-in-brazil-monitoring',
      location: 'Bangladesh',
    });
    expect(isIndexableCircular(brazilUrl, '2026-12-14')).toBe(false);

    const genericAirAstra = sample({
      official_url: 'https://airastra.com/career',
      apply_url: 'https://airastra.com/career',
    });
    expect(isIndexableCircular(genericAirAstra, '2026-12-14')).toBe(false);
  });

  it('cleans polluted titles, uses accurate district/postal codes, and adds identifier + directApply + HTML description', () => {
    const html = renderCircularPage(
      sample({
        title_en: 'Assistant Manager – Marketing Marketing Full Time Arogga Limited, 6th floor Mirpur, Dhaka-1216',
        location: 'Joypurhat',
        overview: 'Verified recruitment opportunity for regional coordination and field operations across Joypurhat district.',
      }),
      [],
      '2026-12-14',
    );
    expect(html).toContain('"title":"Assistant Manager – Marketing"');
    expect(html).toContain('"addressLocality":"Joypurhat"');
    expect(html).toContain('"addressRegion":"Rajshahi Division"');
    expect(html).toContain('"postalCode":"5900"');
    expect(html).toContain('"directApply":false');
    expect(html).toContain('"identifier":{"@type":"PropertyValue"');
    expect(html).toContain('"logo":"https://herewegrow.pro/logos/banks/brac-bank.png"');
  });

  it('builds /sitemap-jobs.xml and omits empty company hubs when activeCompanySlugs is provided', () => {
    const xmlAll = jobsSitemapXml([sample()]);
    expect(xmlAll).toContain('https://herewegrow.pro/jobs</loc>');
    expect(xmlAll).toContain('https://herewegrow.pro/jobs/it</loc>');
    expect(xmlAll).toContain('https://herewegrow.pro/jobs/brac-bank-mto-2026</loc>');

    const xmlActiveOnly = jobsSitemapXml([sample()], new Set(['brac-bank']));
    expect(xmlActiveOnly).toContain('https://herewegrow.pro/jobs/company/brac-bank</loc>');
    expect(xmlActiveOnly).not.toContain('https://herewegrow.pro/jobs/company/bangladesh-bank</loc>');
  });
});
