import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { FREE_CV_FORMATS, FREE_CV_PAGE, FREE_CV_PATH, freeCvFiles } from '../shared/freeCvPage';
import { freeCvPage } from '../shared/freeCvHtml';
import { CV_FORMAT_LINKS } from '../shared/cvFormatPage';
import { seoPagePaths, sitemapXml } from './seo';

const pub = (url: string) => new URL(`../public${url}`, import.meta.url);
const REVIEWED_MEDIA = [
  '3d787bb3e1c5f2f8',
  'ec1fdda1b68f4eb8',
  'ada861c0e916b6ca',
  'af1d7d241ca4ffac',
  '1a4959916991f5db',
  '19c0bb9f9ed54dfc',
  '5eb911fb76b1b7bc',
  'daec91224ea59a93',
  'a818706f6f92bd9f',
  'f1bb9e538dffb746',
  '664f1fc70c710845',
];

describe('free CV files', () => {
  it('offers 5 to 10 formats with distinct names, uses and image descriptions', () => {
    expect(FREE_CV_FORMATS.length).toBeGreaterThanOrEqual(5);
    expect(FREE_CV_FORMATS.length).toBeLessThanOrEqual(10);
    for (const key of ['slug', 'name', 'bestFor', 'alt'] as const) expect(new Set(FREE_CV_FORMATS.map((f) => f[key])).size).toBe(FREE_CV_FORMATS.length);
  });

  it('publishes no file that no listed format uses', () => {
    const used = FREE_CV_FORMATS.flatMap((f) => Object.values(freeCvFiles(f)).flat()).map((u) => u.replace('/free-cv/', ''));
    expect(readdirSync(pub('/free-cv')).sort()).toEqual(used.sort());
  });

  it.each(FREE_CV_FORMATS)('$slug has a Word, PDF, image and preview file, with the stated page count', (f) => {
    const files = freeCvFiles(f);
    expect(files.images).toHaveLength(f.pages);
    for (const url of [files.docx, files.pdf, ...files.images, ...files.previews]) expect(existsSync(pub(url)), url).toBe(true);
    expect(existsSync(pub(`/free-cv/${f.slug}-page-${f.pages + 1}.png`))).toBe(false);
    const pdfPages = readFileSync(pub(files.pdf)).toString('latin1').match(/\/Type\s*\/Page\b/g)!.length;
    expect(pdfPages).toBe(f.pages);
  });

  it.each(FREE_CV_FORMATS)('$slug Word file holds sample data only: reviewed pictures, no links, real contacts or personal metadata', async (f) => {
    const zip = await JSZip.loadAsync(readFileSync(pub(freeCvFiles(f).docx)));
    const names = Object.keys(zip.files);
    expect(names.filter((n) => n.endsWith('/') || /embeddings\/|comments|\.wdp$/.test(n))).toEqual([]);
    // Only pictures that a person has looked at may ship (background artwork and the blank photo placeholder).
    const media = names.filter((n) => n.startsWith('word/media/'));
    expect(media).toHaveLength(2);
    for (const n of media) expect(REVIEWED_MEDIA, n).toContain(createHash('sha256').update(await zip.files[n].async('nodebuffer')).digest('hex').slice(0, 16));
    let all = '';
    for (const n of names.filter((x) => /\.(xml|rels)$/.test(x))) all += await zip.files[n].async('string');
    expect(all).not.toMatch(/TargetMode="External"|<w:hyperlink|<w:ins |<w:del |@gmail\.com|@yahoo\./);
    const text = (await zip.files['word/document.xml'].async('string')).replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
    expect(text).toContain(f.sample);
    const emails = text.match(/[\w.+-]+@[\w-]+\.\w+/g) ?? [];
    expect(emails.length).toBeGreaterThan(0);
    expect(emails.filter((e) => e !== 'yourname@example.com')).toEqual([]);
    expect(text).toContain('1XXX-XXXXXX');
    expect(text).not.toMatch(/\d{6,}/);
    expect(await zip.files['docProps/core.xml'].async('string')).toContain('<dc:creator>HereWeGrow</dc:creator>');
  });
});

describe(FREE_CV_PATH, () => {
  const page = freeCvPage();

  it('has a search title and description for free Word, PDF and image downloads', () => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    for (const w of ['Free CV Template', 'Download', 'Word', 'PDF', 'Image']) expect(page.title).toContain(w);
    expect(page.description.length).toBeLessThanOrEqual(155);
    expect(page.title).not.toMatch(/bangladesh/i); // /cv-format-bd keeps the Bangladesh phrases
    expect(FREE_CV_PAGE.h1).toContain('Free CV Template Download');
  });

  it('prerenders every download link and a described preview image without JavaScript', () => {
    for (const f of FREE_CV_FORMATS) {
      const files = freeCvFiles(f);
      for (const url of [files.docx, files.pdf, ...files.images]) expect(page.body).toContain(`href="${url}" download`);
      expect(page.body).toContain(`src="${files.previews[0]}" alt="${f.alt}"`);
    }
    expect(page.body).not.toContain('৳');
    for (const href of ['/cv-format-bd', '/builder', '/templates']) expect(page.body).toContain(`href="${href}"`);
  });

  it('describes the page images for image search and lists them in the sitemap', () => {
    const list = page.jsonLd.find((x) => (x as { '@type': string })['@type'] === 'ItemList') as { itemListElement: { item: Record<string, unknown> }[] };
    expect(list.itemListElement).toHaveLength(FREE_CV_FORMATS.length);
    for (const e of list.itemListElement) {
      expect(e.item['@type']).toBe('ImageObject');
      for (const k of ['contentUrl', 'license', 'acquireLicensePage', 'creditText', 'copyrightNotice', 'creator']) expect(e.item[k], k).toBeTruthy();
    }
    expect(seoPagePaths()).toContain(FREE_CV_PATH);
    const entry = sitemapXml().split('\n').find((l) => l.includes(`<loc>https://herewegrow.pro${FREE_CV_PATH}</loc>`))!;
    expect(entry.match(/<image:loc>/g)!.length).toBe(FREE_CV_FORMATS.reduce((n, f) => n + f.pages, 0));
  });

  it('is linked from the CV format guide', () => {
    expect(CV_FORMAT_LINKS.some((l) => l.href === FREE_CV_PATH)).toBe(true);
  });
});
