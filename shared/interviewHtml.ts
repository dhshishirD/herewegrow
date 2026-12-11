// Plain-HTML body and JSON-LD for /interview-questions-bangladesh (rendered into dist at build time).
// Every one of the 42 questions is prerendered inside <details> so search engines see 100% of the content without JS.

import { esc } from './pageHtml';
import { SITE, a, crumbsLd, faqHtml, faqLd, footerHtml, webPageLd } from './seoPageHtml';
import {
  ALL_QUESTIONS,
  BD_INTERVIEW_FORMATS,
  INTERVIEW_ANSWER,
  INTERVIEW_AUTHOR,
  INTERVIEW_FAQ,
  INTERVIEW_LINKS,
  INTERVIEW_PATH,
  INTERVIEW_SEO,
  INTERVIEW_UPDATED,
  MISTAKES_TABLE,
  PREP_CHECKLIST,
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
  const qaHtml = `<section id="questions"><h2>শীর্ষ ${ALL_QUESTIONS.length}টি ইন্টারভিউ প্রশ্ন ও উত্তর (২০২৬)</h2>${ALL_QUESTIONS.map(
    (q, idx) =>
      `<details id="q-${esc(q.id)}"><summary><h3>${idx + 1}. ${esc(q.q.en)} — <span lang="bn">${esc(q.q.bn)}</span></h3></summary><p><strong>কেন জিজ্ঞেস করেন:</strong> ${esc(q.why.bn)} (${esc(q.why.en)})</p><p><strong>কীভাবে উত্তর দেবেন:</strong> ${esc(q.how.bn)} (${esc(q.how.en)})</p><p><strong>English sample:</strong> ${esc(q.sample.en)}</p><p><strong>বাংলা নমুনা:</strong> <span lang="bn">${esc(q.sample.bn)}</span></p><ul>${q.mistakes.map((m) => `<li>এড়িয়ে চলুন: ${esc(m.bn)}</li>`).join('')}</ul></details>`,
  ).join('')}</section>`;

  const formatsHtml = `<section id="formats"><h2>বাংলাদেশে কোন প্রতিষ্ঠানের ইন্টারভিউ কীভাবে হয়</h2><table><thead><tr><th>সেক্টর</th><th>ধাপসমূহ</th><th>মূল ফোকাস</th></tr></thead><tbody>${BD_INTERVIEW_FORMATS.map(
    (f) => `<tr><th>${esc(f.title.bn)}</th><td>${esc(f.stages.bn)}</td><td>${esc(f.focus.bn)}</td></tr>`,
  ).join('')}</tbody></table></section>`;

  const mistakesHtml = `<section id="mistakes"><h2>ইন্টারভিউতে সাধারণ ভুল ও সঠিক উপায়</h2><table><thead><tr>${MISTAKES_TABLE.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${MISTAKES_TABLE.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></section>`;

  const checklistHtml = `<section id="checklist"><h2>ইন্টারভিউ প্রস্তুতির চেকলিস্ট</h2><ul>${PREP_CHECKLIST.map((c) => `<li>${esc(c.text.bn)}</li>`).join('')}</ul></section>`;

  const quickCta = `<p>${a('#practice', 'মক ইন্টারভিউ শুরু করুন')} · ${a('/builder', 'ইন্টারভিউ-রেডি সিভি বানান (ফ্রি)')} · ${a('/tools/cv-checker', 'ফ্রি CV চেকার')}</p>`;

  const body = `<article><h1>${esc(INTERVIEW_SEO.h1)}</h1><p><strong>${esc(INTERVIEW_ANSWER)}</strong></p>${quickCta}${qaHtml}${formatsHtml}${checklistHtml}${mistakesHtml}${faqHtml('ইন্টারভিউ সংক্রান্ত সাধারণ প্রশ্ন (FAQ)', INTERVIEW_FAQ)}<section id="tools"><h2>আরও ক্যারিয়ার টুলস ও গাইড</h2><ul>${INTERVIEW_LINKS.map((l) => `<li>${a(l.href, l.text)}</li>`).join('')}</ul></section>${footerHtml({ updated: INTERVIEW_UPDATED, checked: INTERVIEW_UPDATED, author: INTERVIEW_AUTHOR, lines: ['নমুনা উত্তরগুলো কাঠামো বোঝার জন্য; ইন্টারভিউ বোর্ডে আপনার আসল অভিজ্ঞতা ও তথ্য ব্যবহার করুন।'] })}</article>`;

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
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Top 42 Bangladesh Job Interview Questions & Answers',
        numberOfItems: ALL_QUESTIONS.length,
        itemListElement: ALL_QUESTIONS.map((q, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: q.q.en,
          url: `${SITE}${INTERVIEW_PATH}#q-${q.id}`,
        })),
      },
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
