// Plain-HTML body and JSON-LD for /free-cv-template (copy in shared/freeCvPage.ts).
import { esc } from './pageHtml';
import { SITE, a, blockHtml, crumbsLd, faqHtml, footerHtml, webPageLd } from './seoPageHtml';
import {
  FREE_CV_AUTHOR, FREE_CV_BLOCKS, FREE_CV_FAQ, FREE_CV_FORMATS, FREE_CV_GROUPS, FREE_CV_LABELS, FREE_CV_LINKS, FREE_CV_LINKS_HEADING,
  FREE_CV_PAGE, FREE_CV_PATH, FREE_CV_UPDATED, freeCvFiles, imageLabel, pagesLabel, type FreeCvFormat,
} from './freeCvPage';

const get = (url: string, text: string) => `<a href="${url}" download>${esc(text)}</a>`;

function card(f: FreeCvFormat): string {
  const files = freeCvFiles(f);
  const buttons = [get(files.docx, FREE_CV_LABELS.docx), get(files.pdf, FREE_CV_LABELS.pdf), ...files.images.map((u, i) => get(u, imageLabel(f.pages, i)))];
  return `<section id="${f.slug}"><h3>${esc(f.name)} (${esc(f.bn)})</h3><p><img src="${files.previews[0]}" alt="${esc(f.alt)}" width="600" height="849" loading="lazy" /></p><p>${pagesLabel(f.pages)}. ${esc(f.bestFor)}</p><p>ফ্রি ডাউনলোড: ${buttons.join(' · ')}</p></section>`;
}

const inGroup = (id: string) => FREE_CV_FORMATS.filter((f) => f.group === id);

export function freeCvPage() {
  const url = `${SITE}${FREE_CV_PATH}`;
  const license = `${url}#license`;
  const images = FREE_CV_FORMATS.flatMap((f) => freeCvFiles(f).images.map((i) => `${SITE}${i}`));
  const body = `<article><h1>${esc(FREE_CV_PAGE.h1)}</h1><p><strong>${esc(FREE_CV_PAGE.answer)}</strong></p>`
    + `<nav><h2>${esc(FREE_CV_PAGE.jumpHeading)}</h2><ul>${FREE_CV_GROUPS.map((g) => `<li><a href="#${g.id}">${esc(g.nav)}</a><ul>${inGroup(g.id).map((f) => `<li><a href="#${f.slug}">${esc(f.name)}</a></li>`).join('')}</ul></li>`).join('')}</ul></nav>`
    + FREE_CV_GROUPS.map((g) => `<section id="${g.id}"><h2>${esc(g.h2)}</h2><p>${esc(g.intro)}</p>${inGroup(g.id).map(card).join('')}</section>`).join('')
    + FREE_CV_BLOCKS.map((b) => blockHtml(b)).join('')
    + faqHtml(FREE_CV_PAGE.faqHeading, FREE_CV_FAQ)
    + `<section id="license"><h2>ব্যবহারের শর্ত</h2><p>${esc(FREE_CV_PAGE.license)}</p></section>`
    + `<section id="more"><h2>${esc(FREE_CV_LINKS_HEADING)}</h2><ul>${FREE_CV_LINKS.map((k) => `<li>${a(k.href, k.text)}</li>`).join('')}</ul></section>`
    + footerHtml({ updated: FREE_CV_UPDATED, checked: FREE_CV_UPDATED, author: FREE_CV_AUTHOR, lines: [FREE_CV_PAGE.note] })
    + `</article>`;
  const jsonLd: unknown[] = [
    webPageLd({ path: FREE_CV_PATH, type: 'CollectionPage', name: FREE_CV_PAGE.h1, description: FREE_CV_PAGE.description, date: FREE_CV_UPDATED, author: FREE_CV_AUTHOR }),
    {
      '@type': 'ItemList',
      name: 'Free CV templates',
      itemListElement: FREE_CV_FORMATS.map((f, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'ImageObject',
          name: f.alt,
          url: `${url}#${f.slug}`,
          contentUrl: `${SITE}${freeCvFiles(f).images[0]}`,
          thumbnailUrl: `${SITE}${freeCvFiles(f).previews[0]}`,
          license,
          acquireLicensePage: license,
          creditText: 'HereWeGrow',
          copyrightNotice: 'HereWeGrow',
          creator: { '@type': 'Organization', name: 'HereWeGrow', url: `${SITE}/` },
        },
      })),
    },
    crumbsLd([['HereWeGrow', '/'], ['Free CV templates', FREE_CV_PATH]]),
  ];
  return {
    path: FREE_CV_PATH,
    title: FREE_CV_PAGE.title,
    description: FREE_CV_PAGE.description,
    image: images[0],
    body,
    jsonLd,
    priority: 0.9,
    images,
  };
}
