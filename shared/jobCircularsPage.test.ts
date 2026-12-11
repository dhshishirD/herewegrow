import { describe, expect, it } from 'vitest';
import { jobCircularsPage } from './jobCircularsHtml';
import { JOB_CIRCULARS_PATH, JOB_CIRCULARS_SEO } from './jobCircularsPage';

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
});
