import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FREE_CV_FORMATS, FREE_CV_PATH, freeCvCallout } from '../shared/freeCvPage';
import { blogPostPage, type PublicPost } from '../shared/blogSeo';
import { parsePost } from '../shared/blogParse';
import { seoPagePaths } from './seo';

const post = (slug: string): PublicPost => ({ slug, title: 'T', metaTitle: 'T', metaDescription: 'D', publishDate: '2026-12-01', publishedAt: '2026-12-01T03:00:00.000Z', modifiedAt: '2026-12-01T03:00:00.000Z', minutes: 3, keywords: [], body: 'লেখা' });
const slugs = readdirSync('content/blog').map((f) => f.replace(/\.md$/, ''));

describe('free CV download box on blog posts', () => {
  it('links a job post to its own free format and other CV posts to the full list', () => {
    expect(freeCvCallout('ngo-job-cv')!.href).toBe(`${FREE_CV_PATH}#ngo-job-cv-format`);
    expect(freeCvCallout('it-fresher-cv')!.href).toBe(`${FREE_CV_PATH}#it-fresher-cv-template`);
    expect(freeCvCallout('cv-lekhar-niyom')!.href).toBe(FREE_CV_PATH);
  });

  it('only points at sections that exist on the download page', () => {
    const anchors = new Set(['', 'fresher-cv', 'job-cv', 'simple-cv', ...FREE_CV_FORMATS.map((f) => f.slug)]);
    for (const slug of slugs) {
      const c = freeCvCallout(slug);
      if (c) expect(anchors, slug).toContain(c.href.split('#')[1] ?? '');
    }
  });

  it('stays off marriage biodata and application-photo posts', () => {
    for (const slug of ['marriage-biodata-example', 'muslim-marriage-biodata', 'biodata-format', 'photo-signature-size']) expect(freeCvCallout(slug), slug).toBeNull();
  });

  it('is in the prerendered post HTML, outside the article', () => {
    const html = blogPostPage(post('google-docs-cv'), new Set()).body;
    expect(html).toContain(`</article><aside><p><a href="${freeCvCallout('google-docs-cv')!.href}">`);
    expect(blogPostPage(post('muslim-marriage-biodata'), new Set()).body).not.toContain(FREE_CV_PATH);
  });
});

describe('driver CV blog post', () => {
  const p = parsePost(readFileSync('content/blog/driver-cv-lekhar-niyom.md', 'utf8'), 'driver');

  it('targets the Bangla driver CV search and sends readers to the free driver format', () => {
    expect(p.primaryKeyword).toBe('ড্রাইভিং সিভি বাংলা');
    expect(p.metaTitle.length).toBeLessThanOrEqual(60);
    expect(p.metaDescription.length).toBeLessThanOrEqual(155);
    expect(p.body).toContain(`](${FREE_CV_PATH}#driver-cv-format)`);
    expect(p.body).not.toMatch(/\d{6,}|@gmail\.com/);
    expect(freeCvCallout(p.slug)!.href).toBe(`${FREE_CV_PATH}#driver-cv-format`);
  });

  it('links only to blog posts that exist', () => {
    for (const m of p.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\)/g)) expect(slugs).toContain(m[1]);
  });

  it('links only to site pages that exist', () => {
    for (const m of p.body.matchAll(/\]\((\/(?!blog\/)[a-z0-9/-]*)(?:#[a-z0-9-]+)?\)/g)) expect(seoPagePaths()).toContain(m[1]);
  });

  it('has an id no other post uses', () => {
    const ids = slugs.map((s) => parsePost(readFileSync(`content/blog/${s}.md`, 'utf8'), s).id);
    expect(ids.filter((i) => i === p.id)).toHaveLength(1);
  });
});
