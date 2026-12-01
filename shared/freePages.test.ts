// What visitors and search engines see: the three free templates must read as free everywhere, the others as paid.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { cvFormatPage } from './cvFormatHtml';
import { CV_FORMAT_BLOCKS, CV_FORMAT_FAQ, CV_FORMAT_LINKS, CV_FORMAT_SEO, cvFormatGallery, cvFormatToc } from './cvFormatPage';
import { categoryPages } from './categoryHtml';
import { CATEGORY_PAGES, cardLine, categoryCards } from './categoryCopy';
import { FREE_TEMPLATE_IDS } from './freeTemplates';
import { routeSeo } from './seo';
import { templateGuide } from './templateCopy';
import { findTemplate } from './templates';
import { prerenderedPages } from '../scripts/seo';

const cv = cvFormatPage();
const plain = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const section = cv.body.match(/<section id="free-word">[\s\S]*?<\/section>/)?.[0] ?? '';

describe('/cv-format-bd free Word downloads', () => {
  it('puts the section right after the intro answer, before the table of contents, and lists it there', () => {
    expect(section).not.toBe('');
    expect(cv.body.indexOf('id="free-word"')).toBeLessThan(cv.body.indexOf('<nav id="toc"'));
    expect(cvFormatToc()[0].id).toBe('free-word');
    expect(section).toContain('<h2>Bangladeshi CV Format Word File: ফ্রি ডাউনলোড (DOCX)</h2>');
  });
  it('has a card for each free file: preview with alt text, template page link and one-click download', () => {
    const alts = ['ফ্রেশারের এক পৃষ্ঠার CV format, Word ফাইলের প্রিভিউ', 'অভিজ্ঞদের দুই পৃষ্ঠার প্রফেশনাল CV format প্রিভিউ', 'ব্যাংক চাকরির CV format Bangladesh, Word ফাইল প্রিভিউ'];
    FREE_TEMPLATE_IDS.forEach((id, i) => {
      expect(section).toContain(`href="/api/free-download?id=${id}&amp;from=%2Fcv-format-bd"`);
      expect(section).toContain(`href="/templates/${id}"`);
      expect(section).toContain(`src="/templates/${id}/thumb.webp"`);
      expect(section).toContain(`alt="${alts[i]}"`);
      expect(existsSync(`public/templates/${id}/thumb.webp`)).toBe(true);
    });
    expect(section.match(/Word ফাইল ডাউনলোড \(DOCX\)/g)).toHaveLength(3);
    for (const h of ['কোন ফাইলটি আপনার জন্য?', 'লেআউট ঠিক রেখে Word CV কীভাবে এডিট করবেন?', 'মোবাইলে এডিট করা যাবে?', 'ডাউনলোডের পর যে ৫টি জিনিস অবশ্যই বদলাবেন']) expect(section, h).toContain(`<h3>${h}</h3>`);
    expect(section).toContain('<table>');
    for (const href of ['/templates', '/builder', '/blog/cv-lekhar-niyom']) expect(section, href).toContain(`href="${href}"`);
    expect(plain(section)).not.toContain('>>');
  });
  it('uses the agreed meta description and keeps the title and heading', () => {
    expect(CV_FORMAT_SEO.description).toBe('বাংলাদেশি CV ফরম্যাট (Word): ৩টি DOCX ফাইল ফ্রি ডাউনলোড করুন। সাথে সেকশনের ক্রম, নমুনা সিভি ও চেকলিস্ট।');
    expect(CV_FORMAT_SEO.title).toBe('CV Format Bangladesh: সিভি ফরম্যাট ও লেখার নিয়ম | HWG');
    expect(CV_FORMAT_SEO.h1).toBe('CV Format (সিভি ফরম্যাট): বাংলাদেশে চাকরির সিভি লেখার নিয়ম');
  });
  it('has no leftover statement that there is no free Word file, and no free sample PDF claim', () => {
    const text = plain(cv.body);
    expect(text).not.toContain('(.docx নমুনা ফাইল) এখনো দেওয়া হয়নি');
    expect(text).not.toContain('আলাদা Word ফাইল ফ্রিতে দেওয়া হয় না');
    expect(text).not.toContain('প্রতিটি Word template ৳২৯');
    expect(CV_FORMAT_LINKS.find((l) => l.href === '/templates')!.text).toContain('ফ্রি');
    expect(text).toContain('আলাদা CV sample PDF ফাইল ডাউনলোডের জন্য এখনো দেওয়া হয়নি');
    const word = CV_FORMAT_BLOCKS.find((b) => b.id === 'word')!;
    expect((word.ul ?? []).join(' ')).toMatch(/৩টি[^।]*ফ্রি/);
    expect((word.ul ?? []).join(' ')).toContain('৳২৯');
  });
  it('answers each FAQ question once, including the new file questions', () => {
    const qs = CV_FORMAT_FAQ.map((f) => f.q);
    expect(new Set(qs).size).toBe(qs.length);
    for (const q of ['Bangladeshi CV format Word file কি ফ্রি?', 'ফাইল কি DOC, না DOCX?', 'Word না PDF, কোনটি পাঠাব?']) expect(qs).toContain(q);
    // the "is there one official format" question was already answered here: not asked twice
    expect(qs.filter((q) => /সরকারি|CV format BD আর/.test(q))).toHaveLength(1);
  });
  it('marks the free ones in the preview gallery', () => {
    for (const g of cvFormatGallery()) expect(g.kind.includes('ফ্রি'), g.id).toBe(FREE_TEMPLATE_IDS.includes(g.id));
  });
});

describe('free templates elsewhere', () => {
  const built = prerenderedPages();
  const pageOf = (path: string) => built.find((p) => p.path === path)!;
  const offerPrice = (path: string) => (pageOf(path).jsonLd as { '@type': string; offers?: { price: number } }[]).find((x) => x['@type'] === 'Product')!.offers!.price;

  it('shows price 0 and a download link, with no price or payment wording, on each free template page', () => {
    for (const id of FREE_TEMPLATE_IDS) {
      const p = pageOf(`/templates/${id}`);
      expect(offerPrice(p.path), id).toBe(0);
      expect(p.body, id).toContain(`href="/api/free-download?id=${id}&amp;from=%2Ftemplates%2F${id}"`);
      const all = `${plain(p.body)} ${p.description} ${routeSeo(p.path)!.description}`;
      expect(all, id).toContain('ফ্রি');
      expect(all, id).not.toMatch(/৳|bKash|Nagad|পেমেন্টের পর|কিনে|কেনার/);
      expect(routeSeo(p.path)!.description.length, id).toBeLessThanOrEqual(155);
      expect(JSON.stringify(templateGuide(findTemplate(id)!)), id).not.toMatch(/৳|bKash|Nagad|কিনে|কেনার/);
    }
  });
  it('keeps paid template pages as they were', () => {
    const p = pageOf('/templates/ats-modern-corporate-2page');
    expect(offerPrice(p.path)).toBe(29);
    expect(p.body).not.toContain('/api/free-download');
    expect(p.description).toContain('৳২৯');
  });
  it('labels free cards on category pages and does not call every format paid there', () => {
    for (const c of CATEGORY_PAGES) {
      const cards = categoryCards(c);
      const free = cards.filter((k) => FREE_TEMPLATE_IDS.includes(k.id));
      for (const k of cards) {
        expect(cardLine(k).includes('ফ্রি।'), k.id).toBe(free.includes(k));
        expect(cardLine(k).includes('৳২৯'), k.id).toBe(!free.includes(k));
      }
      if (!free.length) continue;
      const html = plain(categoryPages().find((p) => p.path.endsWith(`/${c.slug}`))!.body);
      expect(`${html} ${c.description}`, c.slug).not.toContain('প্রতিটি ফরম্যাট ৳');
      expect(c.description, c.slug).toContain('ফ্রি');
      expect(c.description.length, c.slug).toBeLessThanOrEqual(155);
    }
  });
  it('says some templates are free on the template list description', () => {
    const d = routeSeo('/templates')!.description;
    expect(d).toContain('৩টি ফ্রি');
    expect(d).toContain('৳২৯');
    expect(d.length).toBeLessThanOrEqual(155);
  });
});
