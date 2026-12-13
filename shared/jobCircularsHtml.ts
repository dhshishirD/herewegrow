// Plain-HTML body and JSON-LD for /job-circular-bangladesh (rendered into dist at build time).
import { esc } from './pageHtml';
import { SITE, a, blockHtml, crumbsLd, faqHtml, faqLd, footerHtml, webPageLd } from './seoPageHtml';
import {
  JOB_CIRCULARS_ANSWER,
  JOB_CIRCULARS_AUTHOR,
  JOB_CIRCULARS_BLOCKS,
  JOB_CIRCULARS_FAQ,
  JOB_CIRCULARS_LINKS,
  JOB_CIRCULARS_PATH,
  JOB_CIRCULARS_SEO,
  JOB_CIRCULARS_UPDATED,
  OFFICIAL_PORTALS,
  SECTOR_KITS,
} from './jobCircularsPage';

export interface JobCircularsBuildPage {
  path: string;
  title: string;
  description: string;
  image: string;
  body: string;
  jsonLd: unknown[];
  priority: number;
  lastmod: string;
}

export function jobCircularsPage(): JobCircularsBuildPage {
  const portalsHtml = `<section id="portals"><h2>অফিসিয়াল জব সার্কুলার পোর্টাল (বাংলাদেশ ২০২৬)</h2><ul>${OFFICIAL_PORTALS.map(
    (p) =>
      `<li><h3>${esc(p.sector)} — <a href="${esc(p.url)}" rel="noopener noreferrer">${esc(p.name)} (${esc(p.domain)})</a></h3><p>${esc(p.covers)} <strong>সিভি টিপস:</strong> ${esc(p.cvTip)}</p></li>`,
  ).join('')}</ul></section>`;

  const kitsHtml = `<section id="kits"><h2>সেক্টরভিত্তিক আবেদন কিট (Teletalk, Bank, NGO, BOESL)</h2>${SECTOR_KITS.map(
    (k) =>
      `<div><h3>${esc(k.title)}</h3><ol>${k.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><p>${a(k.primaryLink.href, k.primaryLink.label)} · ${a(k.secondaryLink.href, k.secondaryLink.label)}</p></div>`,
  ).join('')}</section>`;

  const quickCta = `<p>${a('/builder', 'ফ্রি সিভি তৈরি করুন')} · ${a('/tools/photo-signature-resizer', 'টেলিটক ছবি ও স্বাক্ষর রিসাইজার')} · ${a('/tools/scam-shield', 'ভুয়া সার্কুলার যাচাই করুন')}</p>`;

  const body = `<article><h1>${esc(JOB_CIRCULARS_SEO.h1)}</h1><p><strong>${esc(JOB_CIRCULARS_ANSWER)}</strong></p>${quickCta}${portalsHtml}${kitsHtml}${JOB_CIRCULARS_BLOCKS.map((b) => blockHtml(b)).join('')}${faqHtml('জব সার্কুলার সংক্রান্ত সাধারণ প্রশ্ন (FAQ)', JOB_CIRCULARS_FAQ)}<section id="tools"><h2>চাকরির আবেদনের প্রয়োজনীয় টুলস ও গাইড</h2><ul>${JOB_CIRCULARS_LINKS.map((l) => `<li>${a(l.href, l.text)}</li>`).join('')}</ul></section>${footerHtml({ updated: JOB_CIRCULARS_UPDATED, checked: JOB_CIRCULARS_UPDATED, author: JOB_CIRCULARS_AUTHOR, lines: ['HereWeGrow সরকারি বা বেসরকারি কোনো নিয়োগকারী সংস্থা নয়; আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের অফিসিয়াল বিজ্ঞপ্তি যাচাই করুন।'] })}</article>`;

  return {
    path: JOB_CIRCULARS_PATH,
    title: JOB_CIRCULARS_SEO.title,
    description: JOB_CIRCULARS_SEO.description,
    image: `${SITE}/og.jpg`,
    body,
    jsonLd: [
      webPageLd({
        path: JOB_CIRCULARS_PATH,
        type: 'WebPage',
        name: JOB_CIRCULARS_SEO.h1,
        description: JOB_CIRCULARS_SEO.description,
        date: JOB_CIRCULARS_UPDATED,
        author: JOB_CIRCULARS_AUTHOR,
      }),
      faqLd(JOB_CIRCULARS_FAQ),
      crumbsLd([
        ['HereWeGrow', '/'],
        ['Job Circular Bangladesh', JOB_CIRCULARS_PATH],
      ]),
    ],
    priority: 0.9,
    lastmod: JOB_CIRCULARS_UPDATED,
  };
}
