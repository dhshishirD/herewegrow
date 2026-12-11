import { describe, expect, it } from 'vitest';
import { interviewPage } from './interviewHtml';
import { INTERVIEW_PATH, INTERVIEW_SEO } from './interviewPage';

describe('/interview-questions-bangladesh', () => {
  it('title <= 60 and description <= 155 characters', () => {
    expect([...INTERVIEW_SEO.title].length).toBeLessThanOrEqual(60);
    expect([...INTERVIEW_SEO.description].length).toBeLessThanOrEqual(155);
  });

  it('prerenders WebPage, FAQPage and BreadcrumbList JSON-LD with core internal links', () => {
    const p = interviewPage();
    expect(p.path).toBe(INTERVIEW_PATH);
    expect(p.jsonLd.map((x) => (x as { '@type': string })['@type'])).toEqual(['WebPage', 'FAQPage', 'BreadcrumbList']);
    for (const href of ['/builder', '/tools/cv-checker', '/blog/tell-me-about-yourself', '/job-circular-bangladesh']) {
      expect(p.body).toContain(`href="${href}"`);
    }
  });
});
