import { describe, expect, it } from 'vitest';
import { jobCircularsPage } from './jobCircularsHtml';
import { calculateAgeOnDate, JOB_CIRCULARS_PATH, JOB_CIRCULARS_SEO, quickScamScan } from './jobCircularsPage';

describe('/job-circular-bangladesh', () => {
  it('title <= 60 and description <= 155 characters', () => {
    expect([...JOB_CIRCULARS_SEO.title].length).toBeLessThanOrEqual(60);
    expect([...JOB_CIRCULARS_SEO.description].length).toBeLessThanOrEqual(155);
  });

  it('prerenders WebPage, FAQPage and BreadcrumbList JSON-LD with core internal links', () => {
    const p = jobCircularsPage();
    expect(p.path).toBe(JOB_CIRCULARS_PATH);
    expect(p.jsonLd.map((x) => (x as { '@type': string })['@type'])).toEqual(['WebPage', 'FAQPage', 'BreadcrumbList']);
    for (const href of ['/tools/photo-signature-resizer', '/tools/scam-shield', '/builder', '/careers/bcs-cadre-overview']) {
      expect(p.body).toContain(`href="${href}"`);
    }
  });

  it('calculates exact calendar age on a circular cut-off date', () => {
    expect(calculateAgeOnDate('1996-05-15', '2026-12-01')).toEqual({ years: 30, months: 6, days: 16 });
    expect(calculateAgeOnDate('2027-01-01', '2026-12-01')).toBeNull();
    expect(calculateAgeOnDate('bad-date', '2026-12-01')).toBeNull();
  });

  it('detects common circular scam red flags', () => {
    const flags = quickScamScan('Send 500 taka via bKash to apply, no interview needed, contact hr@gmail.com');
    expect(flags.length).toBe(3);
    expect(quickScamScan('Apply via erecruitment.bb.org.bd before 30 Dec')).toEqual([]);
  });
});
