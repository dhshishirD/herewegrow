// Plain-HTML body and JSON-LD for /top-companies-salary-bangladesh. WebPage (with the ranked list), FAQPage and BreadcrumbList.
import { esc } from './pageHtml';
import { SITE, a, blockHtml, crumbsLd, faqHtml, faqLd, footerHtml, webPageLd } from './seoPageHtml';
import {
  SALARY_ANSWER, SALARY_AUTHOR, SALARY_BLOCKS, SALARY_CHECKED, SALARY_FAQ, SALARY_FAQ_HEADING, SALARY_LINKS, SALARY_LINKS_HEADING, SALARY_NOTE, SALARY_PATH,
  SALARY_SEO, SALARY_SOURCES, SALARY_UPDATED, TRAINEE_ROWS, COMPANIES, INDUSTRIES, LEVEL_LABEL,
} from './salaryPage';

export interface SalaryBuildPage {
  path: string;
  title: string;
  description: string;
  image: string;
  body: string;
  jsonLd: unknown[];
  priority: number;
  lastmod: string;
}

const money = (n: number): string => `${n.toLocaleString('en-IN').replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])} টাকা`;

/** The company directory as plain lists, one per industry, so the facts are in the HTML before any script runs. */
function directoryHtml(): string {
  const groups = INDUSTRIES.map((ind) => {
    const items = COMPANIES.filter((c) => c.industry === ind).map((c) => {
      const fig = c.during ? `ট্রেনিং চলাকালে ${money(c.during)}${c.after ? `, কনফার্মেশনের পর ${money(c.after)}` : ''}` : 'যাচাইকৃত এন্ট্রি বেতন পাওয়া যায়নি';
      return `<li><strong>${esc(c.name)}</strong>${c.programme ? ` (${esc(c.programme)})` : ''}: ${esc(fig)}${c.selfNote ? `; ${esc(c.selfNote)} (স্ব-রিপোর্টেড)` : ''}. ডেটার মান: ${esc(LEVEL_LABEL[c.level])}।</li>`;
    }).join('');
    return `<h3>${esc(ind)}</h3><ul>${items}</ul>`;
  }).join('');
  return `<section id="directory"><h2>কোম্পানি ডিরেক্টরি ও তুলনা</h2>${groups}</section>`;
}

export function salaryPage(): SalaryBuildPage {
  const body = `<article><h1>${esc(SALARY_SEO.h1)}</h1><p><strong>${esc(SALARY_ANSWER)}</strong></p>${SALARY_BLOCKS.map((b) => blockHtml(b)).join('')}${directoryHtml()}${faqHtml(SALARY_FAQ_HEADING, SALARY_FAQ)}<section id="more"><h2>${esc(SALARY_LINKS_HEADING)}</h2><ul>${SALARY_LINKS.map((l) => `<li>${a(l.href, l.text)}</li>`).join('')}</ul></section>${footerHtml({ sources: SALARY_SOURCES, updated: SALARY_UPDATED, checked: SALARY_CHECKED, author: SALARY_AUTHOR, lines: [SALARY_NOTE] })}</article>`;
  return {
    path: SALARY_PATH,
    title: SALARY_SEO.title,
    description: SALARY_SEO.description,
    image: `${SITE}/og.jpg`,
    body,
    jsonLd: [
      webPageLd({
        path: SALARY_PATH, type: 'WebPage', name: SALARY_SEO.h1, description: SALARY_SEO.description, date: SALARY_UPDATED, author: SALARY_AUTHOR,
        extra: { mainEntity: { '@type': 'ItemList', name: 'Management trainee programmes with published salaries', numberOfItems: TRAINEE_ROWS.length, itemListElement: TRAINEE_ROWS.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: `${r.org}: ${r.programme}` })) } },
      }),
      faqLd(SALARY_FAQ),
      crumbsLd([['HereWeGrow', '/'], ['Salary guide', SALARY_PATH]]),
    ],
    priority: 0.8,
    lastmod: SALARY_UPDATED,
  };
}
