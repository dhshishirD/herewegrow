// Plain-HTML body and JSON-LD for /interview-questions-bangladesh (rendered into dist at build time).
import { esc } from './pageHtml';
import { SITE, a, blockHtml, crumbsLd, faqHtml, faqLd, footerHtml, webPageLd } from './seoPageHtml';
import {
  INTERVIEW_ANSWER,
  INTERVIEW_AUTHOR,
  INTERVIEW_BLOCKS,
  INTERVIEW_FAQ,
  INTERVIEW_LINKS,
  INTERVIEW_PATH,
  INTERVIEW_QAS,
  INTERVIEW_SEO,
  INTERVIEW_UPDATED,
} from './interviewPage';

export interface InterviewBuildPage {
  path: string;
  title: string;
  description: string;
  image: string;
  body: string;
  jsonLd: unknown[];
  priority: number;
  lastmod: string;
}

export function interviewPage(): InterviewBuildPage {
  const qaHtml = `<section id="questions"><h2>শীর্ষ ইন্টারভিউ প্রশ্ন ও কপি-পেস্ট উত্তর (২০২৬)</h2>${INTERVIEW_QAS.map(
    (q) =>
      `<article><h3>${esc(q.question)} — ${esc(q.questionBn)}</h3><p><em>টিপস:</em> ${esc(q.howToAnswer)}</p><p><strong>English sample:</strong> ${esc(q.sampleEn)}</p><p><strong>বাংলা নমুনা:</strong> ${esc(q.sampleBn)}</p></article>`,
  ).join('')}</section>`;

  const quickCta = `<p>${a('/builder', 'ইন্টারভিউ-রেডি সিভি বানান (ফ্রি)')} · ${a('/tools/cv-checker', 'ফ্রি CV চেকার')} · ${a('/blog/tell-me-about-yourself', 'নিজের পরিচয় গাইড')}</p>`;

  const body = `<article><h1>${esc(INTERVIEW_SEO.h1)}</h1><p><strong>${esc(INTERVIEW_ANSWER)}</strong></p>${quickCta}${qaHtml}${INTERVIEW_BLOCKS.map((b) => blockHtml(b)).join('')}${faqHtml('ইন্টারভিউ সংক্রান্ত সাধারণ প্রশ্ন (FAQ)', INTERVIEW_FAQ)}<section id="tools"><h2>আরও ক্যারিয়ার টুলস ও গাইড</h2><ul>${INTERVIEW_LINKS.map((l) => `<li>${a(l.href, l.text)}</li>`).join('')}</ul></section>${footerHtml({ updated: INTERVIEW_UPDATED, checked: INTERVIEW_UPDATED, author: INTERVIEW_AUTHOR, lines: ['নমুনা উত্তরগুলো কাঠামো বোঝার জন্য; ইন্টারভিউ বোর্ডে আপনার আসল অভিজ্ঞতা ও তথ্য ব্যবহার করুন।'] })}</article>`;

  return {
    path: INTERVIEW_PATH,
    title: INTERVIEW_SEO.title,
    description: INTERVIEW_SEO.description,
    image: `${SITE}/og.jpg`,
    body,
    jsonLd: [
      webPageLd({
        path: INTERVIEW_PATH,
        type: 'WebPage',
        name: INTERVIEW_SEO.h1,
        description: INTERVIEW_SEO.description,
        date: INTERVIEW_UPDATED,
        author: INTERVIEW_AUTHOR,
      }),
      faqLd(INTERVIEW_FAQ),
      crumbsLd([
        ['HereWeGrow', '/'],
        ['Interview Questions Bangladesh', INTERVIEW_PATH],
      ]),
    ],
    priority: 0.9,
    lastmod: INTERVIEW_UPDATED,
  };
}
