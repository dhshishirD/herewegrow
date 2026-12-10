// Build step: writes a ready-made HTML page for every public route, so search engines and
// link previews (Google, Facebook, WhatsApp) get the right title, description, image and
// structured data without running JavaScript. Also writes sitemap.xml with image entries.
// The React app replaces the static content as soon as it loads.

import { BUILDER_FAQ, BUILDER_STEPS, BUILDER_UPDATED, designsByGroup, templateForDesign } from '../shared/builderContent';
import { PHOTO_AUTHOR, PHOTO_FAQ, PHOTO_FIGURES_NOTE, PHOTO_FORMATS, PHOTO_INTRO, PHOTO_PRIVACY, PHOTO_SECTIONS, PHOTO_SOURCES, PHOTO_RELATED, PHOTO_REJECTIONS, PHOTO_STEPS, PHOTO_UPDATED_LABEL } from '../shared/photoResizerContent';
import { CVPHOTO_ANSWER, CVPHOTO_AUTHOR, CVPHOTO_COLOURS, CVPHOTO_COLOURS_HEADING, CVPHOTO_DOWNLOAD_NOTE, CVPHOTO_FAQ, CVPHOTO_H1, CVPHOTO_INTRO, CVPHOTO_LIMITS, CVPHOTO_MISTAKES, CVPHOTO_NOT, CVPHOTO_NOT_HEADING, CVPHOTO_PASSPORTSTYLE, CVPHOTO_PATH, CVPHOTO_PRIVACY, CVPHOTO_RELATED, CVPHOTO_SOURCES, CVPHOTO_STEPS, CVPHOTO_TAKE, CVPHOTO_TAKE_HEADING, CVPHOTO_TAKE_INTRO, CVPHOTO_UPDATED_LABEL } from '../shared/cvPhotoContent';
import { PASSPORT_AUTHOR, PASSPORT_FAQ, PASSPORT_INTRO, PASSPORT_MISTAKES, PASSPORT_PATH, PASSPORT_RELATED, PASSPORT_SIZE_NOTE, PASSPORT_SIZE_TABLE, PASSPORT_SOURCES, PASSPORT_STEPS, PASSPORT_TAKE, PASSPORT_UPDATED_LABEL } from '../shared/passportPhotoContent';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';
import { esc, renderPage } from '../shared/pageHtml';
import { PRODUCTS } from '../shared/catalog';
import { GUIDES, type Block } from '../shared/guides';
import { DESIGN_LIST, PRO_DESIGN_COUNT } from '../shared/designList';
import { ABROAD_PAGES } from '../shared/abroadPages';
import { europassPages } from '../shared/europassHtml';
import { higherStudyPages } from '../shared/higherStudyHtml';
import { PARTNER_PLANS, PLANS } from '../shared/plans';
import { PROFILE_PAGES } from '../shared/profilePages';
import { routeSeo } from '../shared/seo';
import { APP_ONLY_PATHS } from '../shared/appPaths';
import { BIODATA_FAQ, BIODATA_HUB, BIODATA_HUB_BN, BIODATA_HUB_PATH, BIODATA_MAKER, BIODATA_MAKER_PATH, BIODATA_STYLES, BIODATA_UPDATED, biodataPreview, biodataStylePath } from '../shared/biodataStyles';
import { SECTORS, SINGLE_TEMPLATE_PRICE, TEMPLATES, TEMPLATES_LASTMOD, shownPages, type Template } from '../shared/templates';
import { templateGuide } from '../shared/templateCopy';
import { categoryPages } from '../shared/categoryHtml';
import { cvFormatPage } from '../shared/cvFormatHtml';
import { freeCvPage } from '../shared/freeCvHtml';
import { salaryPage } from '../shared/salaryHtml';
import { letterPages } from '../shared/letterHtml';
import { CV_CHECKER_GUIDE, HUB_TOOLS, TOOLS_GUIDE_UPDATED, JOB_MATCH_GUIDE, LETTER_TOOL_GUIDE, SCAM_SHIELD_GUIDE } from '../shared/toolsSeo';
import { LETTER_SAMPLES } from '../src/lib/letterSamples';
import { hubBody, hubFaqLd, toolGuideBody, toolGuideLd } from '../shared/toolsSeoHtml';
import { homeBody, homeFaqLd, homeServicesLd } from '../shared/homeHtml';
import { LETTER_LINKS, LETTER_LINKS_HEADING } from '../shared/letterLinks';
import { canonicalPathFor, isListed, isRetired, isVariant, redirectsFile, shouldIndex } from '../shared/templateTiers';

/** Retired templates have no page (the Worker answers 301). Tiers and variants: see shared/templateTiers.ts. */
const LISTED_TEMPLATES = TEMPLATES.filter((t) => isListed(t.id));
/** Listed templates that search engines may index (the hub's ItemList and links only point at these). */
const INDEXABLE_LISTED = LISTED_TEMPLATES.filter((t) => shouldIndex(t));

const SITE = 'https://herewegrow.pro';
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const seo = (path: string) => routeSeo(path)!;

interface SitemapImage {
  loc: string;
  title?: string;
  caption?: string;
}

interface Page {
  path: string;
  title: string;
  description: string;
  image?: string;
  /** Static fallback content placed inside #root. */
  body: string;
  jsonLd?: unknown[];
  priority: number;
  images?: (string | SitemapImage)[];
  lastmod?: string;
  /** Keep out of search results and the sitemap. */
  noindex?: boolean;
  /** Original page when this one is a variant: out of the sitemap, canonical points at the lead. */
  canonical?: string;
}

const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#org`,
  name: 'HereWeGrow',
  url: `${SITE}/`,
  logo: `${SITE}/logo.png`,
  areaServed: { '@type': 'Country', name: 'Bangladesh' },
  contactPoint: { '@type': 'ContactPoint', telephone: '+8801981505761', contactType: 'customer support', availableLanguage: ['Bengali', 'English'] },
};

const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

const link = (path: string, text: string) => `<a href="${path}">${esc(text)}</a>`;

const hasAtsPreview = (id: string) => existsSync(join(process.cwd(), 'public', 'templates', id, 'ats-preview.webp'));

/** Plain-HTML body of a template page: real Bangla content built only from template data (shared/templateCopy.ts). */
function templateBody(t: Template): string {
  const g = templateGuide(t);
  const pages = Array.from({ length: shownPages(t) }, (_, i) => {
    const n = i + 1;
    const alt = `${t.title.bn} (${t.title.en}) — Page ${n} CV template preview`;
    return `<figure><img src="/templates/${esc(t.id)}/page-${n}.webp" alt="${esc(alt)}" width="420" height="594" loading="${n === 1 ? 'eager' : 'lazy'}" /><figcaption>${esc(alt)}</figcaption></figure>`;
  });
  if (hasAtsPreview(t.id)) {
    const alt = `${t.title.bn} (${t.title.en}) — ATS-friendly preview`;
    pages.push(`<figure><img src="/templates/${esc(t.id)}/ats-preview.webp" alt="${esc(alt)}" width="420" height="594" loading="lazy" /><figcaption>${esc(alt)}</figcaption></figure>`);
  }
  return [
    `<h1>${esc(t.title.bn)}</h1>`,
    `<p>${esc(g.summary)}</p>`,
    pages.join(''),
    `<h2>${esc(g.forWhomHeading)}</h2><p>${esc(g.forWhom)}</p>`,
    `<h2>${esc(g.contentsHeading)}</h2><ul>${g.contents.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`,
    `<h2>${esc(g.editHeading)}</h2><ol>${g.steps.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>`,
    `<h2>${esc(g.faqHeading)}</h2>${g.faq.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`,
    `<h2>${esc(g.moreHeading)}</h2><ul>${g.more.map((l) => `<li>${link(l.href, l.text)}</li>`).join('')}</ul>`,
  ].join('');
}

/** Paths of every page the build writes (used by tests). */
export const seoPagePaths = () => pages().map((p) => p.path);
export const seoPageBodies = () => pages().map((p) => ({ path: p.path, body: p.body }));

function pages(): Page[] {
  const services = PRODUCTS.filter((p) => p.kind === 'service');
  const packs = PRODUCTS.filter((p) => p.kind === 'pack');

  const list: Page[] = [
    {
      path: '/',
      ...seo('/'),
      body: homeBody(),
      jsonLd: [ORG, { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'HereWeGrow', url: `${SITE}/`, inLanguage: ['bn', 'en'], publisher: { '@id': `${SITE}/#org` } }, homeFaqLd(), homeServicesLd()],
      priority: 1,
      images: [
        { loc: `${SITE}/team/shishir.webp`, title: 'Daloyar Hassan Shishir — Founder, HereWeGrow', caption: 'HereWeGrow CV writing and career services founder' },
        ...LISTED_TEMPLATES.slice(0, 4).map((t) => ({
          loc: `${SITE}/templates/${t.id}/thumb.webp`,
          title: `${t.title.en} — Word CV Template`,
          caption: `${t.title.bn} (${t.title.en})`,
        })),
      ],
    },
    {
      path: '/services',
      ...seo('/services'),
      body: `<h1>সিভি রাইটিং ও রিভিউ</h1><ul>${services.map((s) => `<li>${esc(s.name.bn)} (${esc(s.name.en)}): ৳${s.price}. ${esc(s.summary.bn)}</li>`).join('')}</ul>`,
      jsonLd: [
        ...services.map((s) => ({
          '@type': 'Service',
          name: s.name.en,
          alternateName: s.name.bn,
          description: s.summary.en,
          provider: { '@id': `${SITE}/#org` },
          areaServed: 'BD',
          offers: { '@type': 'Offer', price: s.price, priceCurrency: 'BDT', url: `${SITE}/services` },
        })),
        crumbs([['HereWeGrow', '/'], ['CV writing', '/services']]),
      ],
      priority: 0.9,
    },
    {
      path: '/templates',
      ...seo('/templates'),
      image: `${SITE}/templates/${LISTED_TEMPLATES[0].id}/thumb.webp`,
      body: `<h1>Word-এ এডিট করার মতো সিভি টেমপ্লেট</h1><ul>${INDEXABLE_LISTED.map((t) => `<li><a href="/templates/${esc(t.id)}"><img src="/templates/${esc(t.id)}/thumb.webp" alt="${esc(t.title.bn)} (${esc(t.title.en)})" width="420" height="594" loading="lazy" /><span>${esc(t.title.bn)} (${esc(t.title.en)})</span></a></li>`).join('')}</ul><p>${link('/free-cv-template', 'ফ্রি CV template ডাউনলোড (Word, PDF, Image)')} · ${link('/cv-format-bd', 'সিভি ফরম্যাট: লেখার নিয়ম ও টিপস')}</p><h2>প্যাক</h2><ul>${packs.map((p) => `<li>${esc(p.name.bn)}: ৳${p.price}</li>`).join('')}</ul>`,
      jsonLd: [
        {
          '@type': 'ItemList',
          name: 'CV templates',
          itemListElement: INDEXABLE_LISTED.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/templates/${t.id}`, name: t.title.en })),
        },
        crumbs([['HereWeGrow', '/'], ['CV templates', '/templates']]),
      ],
      priority: 0.95,
      lastmod: TEMPLATES_LASTMOD,
      images: LISTED_TEMPLATES.map((t) => ({
        loc: `${SITE}/templates/${t.id}/thumb.webp`,
        title: `${t.title.en} — Word CV Template`,
        caption: `${t.title.bn} (${t.title.en}) — Editable Word CV template for Bangladesh jobs`,
      })),
    },
    {
      path: '/tools',
      ...seo('/tools'),
      body: hubBody(HUB_TOOLS.map((x) => ({ href: x.href, name: x.name.bn, body: x.body.bn, guide: x.guide && { href: x.guide.href, label: x.guide.label.bn } }))),
      jsonLd: [
        { '@type': 'CollectionPage', name: 'Free job tools for Bangladesh', dateModified: TOOLS_GUIDE_UPDATED, url: `${SITE}/tools`, inLanguage: ['bn', 'en'] },
        { '@type': 'ItemList', itemListElement: HUB_TOOLS.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name.en, url: `${SITE}${x.href}` })) },
        hubFaqLd(),
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools']]),
      ],
      priority: 0.7,
    },
    {
      path: '/builder',
      ...seo('/builder'),
      image: `${SITE}/blog-assets/mobile-cv/builder-step1-form.webp`,
      body: `<h1>ফ্রি সিভি বিল্ডার</h1><p>সহজ ফর্ম পূরণ করে ${bn(DESIGN_LIST.length)}টি ডিজাইনে সিভি বানান ও PDF ডাউনলোড করুন। Free online CV maker for Bangladesh.</p><h2>অনলাইনে ফ্রি সিভি বানানোর নিয়ম</h2><ol>${BUILDER_STEPS.map((x) => `<li><strong>${esc(x.title.bn)}</strong> ${esc(x.body.bn)}</li>`).join('')}</ol><h2>আপনার চাকরির ধরন অনুযায়ী সিভি ডিজাইন</h2>${designsByGroup().map((g) => `<h3>${esc(g.name.bn)}</h3><ul>${g.items.map((d) => { const tpl = templateForDesign(d.id); return `<li>${esc(d.name.bn)}: ${esc(d.note.bn)}${tpl ? ` · ${link(`/templates/${tpl}`, 'Word ভার্সন')}` : ''}</li>`; }).join('')}</ul>`).join('')}<p>${link('/templates', 'সিভি টেমপ্লেট')} · ${link('/cv-for-gulf-jobs', 'গালফ সিভি ফরম্যাট')} · ${link('/tools/cv-checker', 'ফ্রি সিভি চেকার')} · ${link('/pro', 'Pro')}</p><h2>সিভি বিল্ডার নিয়ে প্রশ্ন</h2><ul>${BUILDER_FAQ.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><p>সর্বশেষ হালনাগাদ ${BUILDER_UPDATED}</p>`,
      jsonLd: [
        {
          '@type': 'WebApplication',
          name: 'HereWeGrow CV builder',
          url: `${SITE}/builder`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Any',
          inLanguage: ['bn', 'en'],
          description: 'Free online CV maker for Bangladeshi job seekers: pick a design, fill the form or upload an old CV, download PDF or Word.',
          featureList: ['Bangladeshi CV personal details and photo', 'Upload an old PDF or Word CV to fill the form', `${DESIGN_LIST.length} CV designs`, 'PDF and Word download', 'Works on a phone', 'English and Bangla'],
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' },
          publisher: { '@type': 'Organization', name: 'HereWeGrow', url: SITE },
        },
        {
          '@type': 'FAQPage',
          mainEntity: BUILDER_FAQ.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })),
        },
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['CV builder', '/builder']]),
      ],
      priority: 0.9,
      images: [
        { loc: `${SITE}/blog-assets/mobile-cv/builder-step1-form.webp`, title: 'HereWeGrow CV Builder — Step 1 Form', caption: 'মোবাইল ও কম্পিউটারে ফ্রি সিভি বিল্ডার ফর্ম পূরণ' },
        { loc: `${SITE}/blog-assets/mobile-cv/builder-step2-design.webp`, title: 'HereWeGrow CV Builder — Step 2 Design', caption: '২৬টি ডিজাইন থেকে সিভি টেমপ্লেট নির্বাচন' },
        { loc: `${SITE}/blog-assets/mobile-cv/builder-step3-download.webp`, title: 'HereWeGrow CV Builder — Step 3 Download', caption: 'ফ্রি PDF ও Word সিভি ডাউনলোড' },
      ],
    },
    {
      path: '/tools/cv-checker',
      ...seo('/tools/cv-checker'),
      image: `${SITE}/blog-assets/ats-cv/ats-friendly-cv-format-bangladesh.webp`,
      body: `${toolGuideBody('ফ্রি সিভি চেকার', 'PDF সিভি আপলোড করে ১০০-এর মধ্যে স্কোর ও সংশোধনের তালিকা পান। ফাইল আপনার ব্রাউজারেই থাকে।', CV_CHECKER_GUIDE)}<figure><img src="/blog-assets/ats-cv/ats-friendly-cv-format-bangladesh.webp" alt="ATS-Friendly CV vs Fancy Design CV: কোন সিভি ফরম্যাট সহজে পাস করে" width="1200" height="675" loading="lazy" /><figcaption>ATS-Friendly CV vs Fancy Design CV — Bangladesh</figcaption></figure>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'HereWeGrow CV checker', dateModified: TOOLS_GUIDE_UPDATED, url: `${SITE}/tools/cv-checker`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/ats-cv/ats-friendly-cv-format-bangladesh.webp`, url: `${SITE}/tools/cv-checker`, name: 'ATS-Friendly CV vs Fancy Design CV', caption: 'ATS-Friendly CV format guide for Bangladesh job portals' },
        toolGuideLd(CV_CHECKER_GUIDE),
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['CV checker', '/tools/cv-checker']]),
      ],
      priority: 0.9,
      images: [{ loc: `${SITE}/blog-assets/ats-cv/ats-friendly-cv-format-bangladesh.webp`, title: 'ATS-Friendly CV vs Fancy Design CV', caption: 'অনলাইন জব পোর্টাল ও কর্পোরেট নিয়োগে ATS-ফ্রেন্ডলি সিভি ফরম্যাট' }],
    },
    {
      path: '/tools/photo-signature-resizer',
      ...seo('/tools/photo-signature-resizer'),
      image: `${SITE}/blog-assets/photo-size/teletalk-bd-govt-job-photo-signature-size-300x300-300x80.webp`,
      body: `<h1>ছবি ও স্বাক্ষর রিসাইজার</h1><p>${esc(PHOTO_INTRO.bn)}</p><figure><img src="/blog-assets/photo-size/teletalk-bd-govt-job-photo-signature-size-300x300-300x80.webp" alt="সরকারি চাকরি ও টেলিটক ছবি ৩০০×৩০০ পিক্সেল ও স্বাক্ষর ৩০০×৮০ পিক্সেলের মাপ" width="1200" height="675" loading="eager" /><figcaption>সরকারি চাকরি ও টেলিটক ছবি (300×300 px) ও স্বাক্ষর (300×80 px) এর মাপ</figcaption></figure><h2>ছবি ও স্বাক্ষর রিসাইজ করার নিয়ম</h2><ol>${PHOTO_STEPS.map((x) => `<li><strong>${esc(x.title.bn)}</strong> ${esc(x.body.bn)}</li>`).join('')}</ol>${PHOTO_SECTIONS.map((x) => `<section id="${x.id}"><h2>${esc(x.h2.bn)}</h2>${x.p.map((q) => `<p>${esc(q.bn)}</p>`).join('')}${x.more ? `<p>${link(x.more.href, x.more.label.bn)}</p>` : ''}</section>`).join('')}<h2>কোন ফরম্যাট চলবে</h2><ul>${PHOTO_FORMATS.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>আমার ছবি কি নিরাপদ?</h2><p>${esc(PHOTO_PRIVACY.bn)}</p><h2>ছবি বা স্বাক্ষর কেন বাতিল হয়?</h2><ul>${PHOTO_REJECTIONS.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>ছবি ও স্বাক্ষর নিয়ে প্রশ্ন</h2><ul>${PHOTO_FAQ.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><h2>সূত্র</h2><ul>${PHOTO_SOURCES.map((x) => `<li><a href="${x.url}" rel="noopener">${esc(x.label.bn)}</a>: ${esc(x.note.bn)}</li>`).join('')}<li>${esc(PHOTO_FIGURES_NOTE.bn)}</li></ul><h2>আবেদনের পরের ধাপ</h2><ul>${PHOTO_RELATED.map((l) => `<li>${link(l.href, l.label.bn)}</li>`).join('')}</ul><p>লেখক: ${link(PHOTO_AUTHOR.url, PHOTO_AUTHOR.name)}, Career Solutions। সর্বশেষ হালনাগাদ ${PHOTO_UPDATED_LABEL.bn}।</p>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'Photo and signature resizer', url: `${SITE}/tools/photo-signature-resizer`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/photo-size/teletalk-bd-govt-job-photo-signature-size-300x300-300x80.webp`, url: `${SITE}/tools/photo-signature-resizer`, name: 'Teletalk Photo and Signature Size Spec (300x300 & 300x80)', caption: 'সরকারি চাকরি ও টেলিটক ছবি ও স্বাক্ষরের মাপ' },
        { '@type': 'FAQPage', mainEntity: PHOTO_FAQ.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) },
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['Photo and signature resizer', '/tools/photo-signature-resizer']]),
      ],
      priority: 0.9,
      images: [{ loc: `${SITE}/blog-assets/photo-size/teletalk-bd-govt-job-photo-signature-size-300x300-300x80.webp`, title: 'Teletalk Photo & Signature Size 300x300 & 300x80', caption: 'সরকারি চাকরি ও টেলিটক ছবি (300×300 px) ও স্বাক্ষর (300×80 px) এর মাপ' }],
    },
    {
      path: PASSPORT_PATH,
      ...seo(PASSPORT_PATH),
      image: `${SITE}/blog-assets/tools/passport-size-photo-maker-bangladesh-mm-pixel.webp`,
      body: `<h1>পাসপোর্ট সাইজ ছবি মেকার</h1><p>${esc(PASSPORT_INTRO.bn)}</p><figure><img src="/blog-assets/tools/passport-size-photo-maker-bangladesh-mm-pixel.webp" alt="পাসপোর্ট সাইজ ছবি মেকার: বাংলাদেশ, ভিসা ও ৩০০ DPI পিক্সেল মাপ" width="1200" height="675" loading="eager" /><figcaption>পাসপোর্ট সাইজ ছবি মেকার (বাংলাদেশ ও ভিসা সাইজ)</figcaption></figure><h2>প্রচলিত প্রিন্ট সাইজ, পিক্সেলে</h2><table><thead><tr><th>মাপ</th><th>মিলিমিটার</th><th>৩০০ DPI-তে পিক্সেল</th></tr></thead><tbody>${PASSPORT_SIZE_TABLE.map((r) => `<tr><td>${esc(r.name.bn)}</td><td>${esc(bn(r.mm))}</td><td>${esc(bn(r.px))}</td></tr>`).join('')}</tbody></table><p>${esc(PASSPORT_SIZE_NOTE.bn)}</p><h2>পাসপোর্ট সাইজ ছবি বানানোর নিয়ম</h2><ol>${PASSPORT_STEPS.map((x) => `<li><strong>${esc(x.title.bn)}</strong> ${esc(x.body.bn)}</li>`).join('')}</ol><h2>ছবি তোলার নিয়ম</h2><ul>${PASSPORT_TAKE.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>সাধারণ ভুল</h2><ul>${PASSPORT_MISTAKES.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>পাসপোর্ট সাইজ ছবি নিয়ে প্রশ্ন</h2><ul>${PASSPORT_FAQ.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><h2>সূত্র</h2><ul>${PASSPORT_SOURCES.map((x) => `<li><a href="${x.url}" rel="noopener">${esc(x.label.bn)}</a>: ${esc(x.note.bn)}</li>`).join('')}</ul><h2>আরও দেখুন</h2><ul>${PASSPORT_RELATED.map((l) => `<li>${link(l.href, l.label.bn)}</li>`).join('')}</ul><p>লেখক: ${link(PASSPORT_AUTHOR.url, PASSPORT_AUTHOR.name)}, Career Solutions। সর্বশেষ হালনাগাদ ${PASSPORT_UPDATED_LABEL.bn}।</p>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'Passport size photo maker', url: `${SITE}${PASSPORT_PATH}`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/tools/passport-size-photo-maker-bangladesh-mm-pixel.webp`, url: `${SITE}${PASSPORT_PATH}`, name: 'Passport Size Photo Maker (Bangladesh & Visa)', caption: 'পাসপোর্ট সাইজ ছবি মেকার: বাংলাদেশ, ভিসা ও ৩০০ DPI পিক্সেল মাপ' },
        { '@type': 'FAQPage', mainEntity: PASSPORT_FAQ.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) },
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['Photo and signature resizer', '/tools/photo-signature-resizer'], ['Passport size photo maker', PASSPORT_PATH]]),
      ],
      priority: 0.8,
      images: [{ loc: `${SITE}/blog-assets/tools/passport-size-photo-maker-bangladesh-mm-pixel.webp`, title: 'Passport Size Photo Maker Bangladesh', caption: 'পাসপোর্ট সাইজ ছবি মেকার: বাংলাদেশ, ভিসা ও ৩০০ DPI পিক্সেল মাপ' }],
    },
    {
      path: CVPHOTO_PATH,
      ...seo(CVPHOTO_PATH),
      image: `${SITE}/blog-assets/tools/professional-cv-photo-background-maker.webp`,
      body: `<h1>${esc(CVPHOTO_H1.bn)}</h1><p>${esc(CVPHOTO_INTRO.bn)}</p><figure><img src="/blog-assets/tools/professional-cv-photo-background-maker.webp" alt="প্রফেশনাল সিভি ছবি মেকার: ব্যাকগ্রাউন্ড পরিবর্তন ও ক্রপ" width="1200" height="675" loading="eager" /><figcaption>প্রফেশনাল সিভি ছবি মেকার</figcaption></figure><h2>সংক্ষিপ্ত উত্তর</h2><p>${esc(CVPHOTO_ANSWER.bn)}</p><h2>প্রফেশনাল সিভি ছবি বানানোর ৪ ধাপ</h2><ol>${CVPHOTO_STEPS.map((x) => `<li><strong>${esc(x.title.bn)}</strong> ${esc(x.body.bn)}</li>`).join('')}</ol><p>${esc(CVPHOTO_DOWNLOAD_NOTE.bn)}</p><h2>${esc(CVPHOTO_TAKE_HEADING.bn)}</h2><p>${esc(CVPHOTO_TAKE_INTRO.bn)}</p><ul>${CVPHOTO_TAKE.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>${esc(CVPHOTO_COLOURS_HEADING.bn)}</h2><ul>${CVPHOTO_COLOURS.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>সাধারণ ভুল</h2><ul>${CVPHOTO_MISTAKES.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h3>টুল যা ভালো পারে না</h3><ul>${CVPHOTO_LIMITS.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>${esc(CVPHOTO_NOT_HEADING.bn)}</h2><ul>${CVPHOTO_NOT.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><p>${link('/tools/photo-signature-resizer', 'ছবি ও স্বাক্ষর রিসাইজার')} · ${link('/tools/passport-size-photo-maker', 'পাসপোর্ট সাইজ ছবি মেকার')}</p><h2>${esc(CVPHOTO_PASSPORTSTYLE.h2.bn)}</h2><p>${esc(CVPHOTO_PASSPORTSTYLE.p.bn)}</p><h2>আমার ছবি কি নিরাপদ?</h2><ul>${CVPHOTO_PRIVACY.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><h2>সিভি ছবি মেকার নিয়ে প্রশ্ন</h2><ul>${CVPHOTO_FAQ.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><h2>সূত্র</h2><ul>${CVPHOTO_SOURCES.map((x) => `<li><a href="${x.url}" rel="noopener">${esc(x.label.bn)}</a>: ${esc(x.note.bn)}</li>`).join('')}</ul><h2>আরও দেখুন</h2><ul>${CVPHOTO_RELATED.map((l) => `<li>${link(l.href, l.label.bn)}</li>`).join('')}</ul><p>লেখক: ${link(CVPHOTO_AUTHOR.url, CVPHOTO_AUTHOR.name)}, Career Solutions। সর্বশেষ হালনাগাদ ${CVPHOTO_UPDATED_LABEL.bn}।</p>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'Professional CV photo maker', url: `${SITE}${CVPHOTO_PATH}`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/tools/professional-cv-photo-background-maker.webp`, url: `${SITE}${CVPHOTO_PATH}`, name: 'Professional CV Photo Background Maker', caption: 'প্রফেশনাল সিভি ছবি মেকার: ব্যাকগ্রাউন্ড পরিবর্তন ও ক্রপ' },
        { '@type': 'FAQPage', mainEntity: CVPHOTO_FAQ.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })) },
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['Professional CV photo', CVPHOTO_PATH]]),
      ],
      priority: 0.8,
      images: [{ loc: `${SITE}/blog-assets/tools/professional-cv-photo-background-maker.webp`, title: 'Professional CV Photo Maker', caption: 'প্রফেশনাল সিভি ছবি মেকার: ব্যাকগ্রাউন্ড পরিবর্তন ও ক্রপ' }],
    },
    {
      path: '/tools/application-letter',
      ...seo('/tools/application-letter'),
      image: `${SITE}/blog-assets/chakrir-dorkhasto/bangla-chakrir-dorkhasto-format-sample.webp`,
      body: `${toolGuideBody('আবেদনপত্র জেনারেটর', 'সরকারি ও বেসরকারি চাকরির আবেদনপত্র, বাংলা ও ইংরেজিতে।', LETTER_TOOL_GUIDE)}<figure><img src="/blog-assets/chakrir-dorkhasto/bangla-chakrir-dorkhasto-format-sample.webp" alt="বাংলায় চাকরির দরখাস্ত লেখার সঠিক নিয়ম ও আবেদনপত্রের কাঠামো" width="1200" height="675" loading="lazy" /><figcaption>বাংলায় চাকরির দরখাস্ত লেখার সঠিক নিয়ম</figcaption></figure><h2>আবেদনপত্রের নমুনা (প্রিভিউ ও Word ডাউনলোড)</h2><p>সব নাম ও তথ্য কাল্পনিক।</p>${LETTER_SAMPLES.map((x) => `<h3>${esc(x.label.bn)}</h3><p>${esc(x.note.bn)}</p><pre>${esc(x.text)}</pre>`).join('')}<h2>${esc(LETTER_LINKS_HEADING)}</h2><ul>${LETTER_LINKS.map((l) => `<li>${link(l.href, l.text)}</li>`).join('')}</ul>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'HereWeGrow application letter generator', dateModified: TOOLS_GUIDE_UPDATED, url: `${SITE}/tools/application-letter`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/chakrir-dorkhasto/bangla-chakrir-dorkhasto-format-sample.webp`, url: `${SITE}/tools/application-letter`, name: 'Bangla Job Application Letter Format', caption: 'বাংলায় চাকরির দরখাস্ত লেখার সঠিক নিয়ম' },
        toolGuideLd(LETTER_TOOL_GUIDE),
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['Application letter generator', '/tools/application-letter']]),
      ],
      priority: 0.9,
      images: [{ loc: `${SITE}/blog-assets/chakrir-dorkhasto/bangla-chakrir-dorkhasto-format-sample.webp`, title: 'Bangla Job Application Letter Format', caption: 'বাংলায় চাকরির দরখাস্ত লেখার সঠিক নিয়ম' }],
    },
    {
      path: '/tools/job-match',
      ...seo('/tools/job-match'),
      image: `${SITE}/blog-assets/tools/cv-job-match-checker-bangladesh.webp`,
      body: `${toolGuideBody('সিভি বনাম চাকরির বিজ্ঞাপন ম্যাচ', 'বিজ্ঞাপনের মূল শব্দের কতটা আপনার সিভিতে আছে, তা দেখুন।', JOB_MATCH_GUIDE)}<figure><img src="/blog-assets/tools/cv-job-match-checker-bangladesh.webp" alt="CV vs Job Circular Match Checker: চাকরির বিজ্ঞাপনের সাথে সিভি ম্যাচ যাচাই" width="1200" height="675" loading="lazy" /><figcaption>CV vs Job Circular Match Checker</figcaption></figure>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'HereWeGrow CV job match checker', dateModified: TOOLS_GUIDE_UPDATED, url: `${SITE}/tools/job-match`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/tools/cv-job-match-checker-bangladesh.webp`, url: `${SITE}/tools/job-match`, name: 'CV vs Job Circular Match Checker', caption: 'চাকরির বিজ্ঞাপনের মূল শব্দের সাথে সিভি ম্যাচ যাচাই' },
        toolGuideLd(JOB_MATCH_GUIDE),
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['CV vs job ad match', '/tools/job-match']]),
      ],
      priority: 0.9,
      images: [{ loc: `${SITE}/blog-assets/tools/cv-job-match-checker-bangladesh.webp`, title: 'CV vs Job Circular Match Checker', caption: 'চাকরির বিজ্ঞাপনের মূল শব্দের সাথে সিভি ম্যাচ যাচাই' }],
    },
    {
      path: '/tools/scam-shield',
      ...seo('/tools/scam-shield'),
      image: `${SITE}/blog-assets/tools/fake-job-scam-checker-bangladesh.webp`,
      body: `${toolGuideBody('ভুয়া চাকরির বিজ্ঞপ্তি চেকার', 'বিজ্ঞপ্তি বা মেসেজ পেস্ট করে লাল পতাকা দেখুন। লেখাটি আপনার ব্রাউজারেই থাকে।', SCAM_SHIELD_GUIDE)}<figure><img src="/blog-assets/tools/fake-job-scam-checker-bangladesh.webp" alt="ভুয়া চাকরির বিজ্ঞপ্তি চেনার উপায় (Fake Job Scam Checker)" width="1200" height="675" loading="lazy" /><figcaption>ভুয়া চাকরির বিজ্ঞপ্তি চেকার (Scam Shield)</figcaption></figure>`,
      jsonLd: [
        { '@type': 'WebApplication', name: 'HereWeGrow fake job checker', dateModified: TOOLS_GUIDE_UPDATED, url: `${SITE}/tools/scam-shield`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: ['bn', 'en'], offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' } },
        { '@type': 'ImageObject', contentUrl: `${SITE}/blog-assets/tools/fake-job-scam-checker-bangladesh.webp`, url: `${SITE}/tools/scam-shield`, name: 'Fake Job Scam Checker Bangladesh', caption: 'ভুয়া চাকরির বিজ্ঞপ্তি চেনার উপায় ও লাল পতাকা যাচাই' },
        toolGuideLd(SCAM_SHIELD_GUIDE),
        crumbs([['HereWeGrow', '/'], ['Free tools', '/tools'], ['Fake job checker', '/tools/scam-shield']]),
      ],
      priority: 0.9,
      images: [{ loc: `${SITE}/blog-assets/tools/fake-job-scam-checker-bangladesh.webp`, title: 'Fake Job Scam Checker Bangladesh', caption: 'ভুয়া চাকরির বিজ্ঞপ্তি চেনার উপায় ও লাল পতাকা যাচাই' }],
    },
    {
      path: '/about',
      ...seo('/about'),
      image: `${SITE}/team/shishir.webp`,
      body: '<h1>HereWeGrow সম্পর্কে</h1><p>দেলোয়ার হাসান শিশির, প্রতিষ্ঠাতা ও লিড সিভি কনসালট্যান্ট, Career Solutions।</p>',
      jsonLd: [
        {
          '@type': 'Person',
          name: 'Daloyar Hassan Shishir',
          alternateName: 'দেলোয়ার হাসান শিশির',
          jobTitle: 'Founder and lead CV consultant',
          worksFor: { '@id': `${SITE}/#org` },
          image: `${SITE}/team/shishir.webp`,
          alumniOf: { '@type': 'CollegeOrUniversity', name: 'Shahjalal University of Science and Technology' },
        },
        crumbs([['HereWeGrow', '/'], ['About', '/about']]),
      ],
      priority: 0.6,
    },
    {
      path: '/contact',
      ...seo('/contact'),
      body: '<h1>যোগাযোগ</h1><p>আপনার নম্বর ও একটি ছোট বার্তা দিন। আমরা যোগাযোগ করব।</p><p>Leave your number and a short message. We will get back to you.</p>',
      jsonLd: [
        { '@type': 'ContactPage', name: 'Contact HereWeGrow', url: `${SITE}/contact`, about: { '@id': `${SITE}/#org` } },
        crumbs([['HereWeGrow', '/'], ['Contact', '/contact']]),
      ],
      priority: 0.5,
    },
    {
      path: '/pro',
      ...seo('/pro'),
      body: `<h1>HereWeGrow Pro</h1><p>মার্কছাড়া PDF ও Word, ${bn(PRO_DESIGN_COUNT)}টি প্রিমিয়াম সিভি ডিজাইন, অনলাইনে সিভি সেভ ও টেমপ্লেটে ছাড়।</p><ul>${PLANS.map((p) => `<li>${esc(p.name.bn)} (${esc(p.name.en)}): ৳${p.price}</li>`).join('')}</ul>`,
      jsonLd: [
        {
          '@type': 'Product',
          name: 'HereWeGrow Pro',
          description: 'CV builder pass: watermark-free PDF and Word downloads, premium designs, saved CVs and template discounts.',
          brand: { '@type': 'Brand', name: 'HereWeGrow' },
          offers: PLANS.map((p) => ({ '@type': 'Offer', name: p.name.en, price: p.price, priceCurrency: 'BDT', url: `${SITE}/pro`, availability: 'https://schema.org/InStock' })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            { '@type': 'Question', name: 'Will money be taken again automatically?', acceptedAnswer: { '@type': 'Answer', text: 'No. You pay once by bKash, Nagad or Rocket. Nothing renews by itself.' } },
            { '@type': 'Question', name: 'What if I buy Pro again while it is active?', acceptedAnswer: { '@type': 'Answer', text: 'The new days are added after your current end date. You never lose days.' } },
            { '@type': 'Question', name: 'What happens to my CVs when Pro ends?', acceptedAnswer: { '@type': 'Answer', text: 'They stay saved. You can still open and edit them; clean downloads return when you renew.' } },
          ],
        },
        crumbs([['HereWeGrow', '/'], ['Pro', '/pro']]),
      ],
      priority: 0.8,
    },
    {
      path: '/partner',
      title: 'অনলাইনে ইনকাম (Online Income BD): সিভি বানিয়ে আয় করুন | HereWeGrow',
      description: 'অনলাইনে ইনকাম করার বাস্তবসম্মত মাধ্যম (Real Online Income Site in Bangladesh)—সিভি, ইউরোপাস সিভি ও কভার লেটার বানিয়ে আয় করুন। ২৬+ ডিজাইন, ক্লায়েন্ট লিংক ও বিকাশ/নগদ পেমেন্ট।',
      body: `<h1>HWG সিভি পার্টনার: ফোন দিয়েই সিভি বানিয়ে অনলাইনে ইনকাম</h1><p>বাংলাদেশে অনলাইনে ইনকাম করার বাস্তবসম্মত ও দক্ষতাভিত্তিক মাধ্যম—কোনো অ্যাড-ক্লিকিং অ্যাপ নয়। ঘরে বসেই প্রফেশনাল সিভি, ইউরোপাস সিভি ও কভার লেটার বানিয়ে আয় করুন; দাম আপনিই ঠিক করবেন।</p><h2>কারা এখান থেকে অনলাইনে আয় করতে পারবেন?</h2><ul><li><strong>শিক্ষার্থী (Online income for students in Bangladesh):</strong> ফোন বা ল্যাপটপ দিয়েই ঘরে বসে সহপাঠী ও চাকরিপ্রার্থীদের জন্য সিভি বানিয়ে আয় করুন।</li><li><strong>ফ্রিল্যান্সার ও টাইপিস্ট (Earn money online by typing):</strong> তৈরি নমুনা ও ইংরেজি ফ্রেজ ব্যাংক ব্যবহার করে কয়েক মিনিটে ক্লায়েন্টের সিভি তৈরি করুন।</li><li><strong>কম্পিউটার ও প্রিন্ট দোকান:</strong> ২৬+ আধুনিক, ATS-বান্ধব ও ইউরোপাস ধাঁচের PDF/Word সিভি দিন।</li><li><strong>ক্যারিয়ার পেজ ও মেন্টর:</strong> নিজস্ব ইনটেক লিংকের মাধ্যমে সহজে ক্লায়েন্টের তথ্য সংগ্রহ করুন।</li></ul><h2>পার্টনার পাস ও মূল্য</h2><ul>${PARTNER_PLANS.map((p) => `<li>${esc(p.name.bn)} (${esc(p.name.en)}): ৳${p.price} / ${p.days} দিন</li>`).join('')}</ul>`,
      jsonLd: [
        {
          '@type': 'Product',
          name: 'HereWeGrow CV Partner Pass',
          description: 'Skill-based online income platform in Bangladesh: create and sell professional CVs, Europass CVs, and cover letters from your phone or computer.',
          brand: { '@type': 'Brand', name: 'HereWeGrow' },
          offers: PARTNER_PLANS.map((p) => ({ '@type': 'Offer', name: p.name.en, price: p.price, priceCurrency: 'BDT', url: `${SITE}/partner`, availability: 'https://schema.org/InStock' })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            { '@type': 'Question', name: 'Is HereWeGrow CV Partner a real online income site in Bangladesh?', acceptedAnswer: { '@type': 'Answer', text: 'Yes—it is a real skill-based online income tool, not an ad-clicking or survey app. You buy a Partner pass once, create CVs and cover letters for real job seekers, and keep 100% of what your clients pay you.' } },
            { '@type': 'Question', name: 'Can students earn money from home with only a mobile phone?', acceptedAnswer: { '@type': 'Answer', text: 'Yes. The Partner Builder, client intake links, phrase bank, and PDF/Word downloads all work in a mobile browser.' } },
            { '@type': 'Question', name: 'Will money be taken again automatically?', acceptedAnswer: { '@type': 'Answer', text: 'No. You pay once by bKash, Nagad or Rocket. Nothing renews by itself.' } },
            { '@type': 'Question', name: 'Is my clients’ information safe?', acceptedAnswer: { '@type': 'Answer', text: 'Each partner sees only their own clients. We never ask for NID or passport numbers.' } },
          ],
        },
        crumbs([['HereWeGrow', '/'], ['CV Partner', '/partner']]),
      ],
      priority: 0.9,
    },
    ...Object.values(PROFILE_PAGES).map((pp): Page => {
      const prod = PRODUCTS.find((p) => p.id === pp.productId)!;
      return {
        path: pp.path,
        ...seo(pp.path),
        body: `<h1>${esc(pp.title.bn)}</h1><p>${esc(pp.lead.bn)}</p><p>${esc(pp.lead.en)}</p><ul>${prod.includes.map((i) => `<li>${esc(i.bn)} (${esc(i.en)})</li>`).join('')}</ul><p>৳${prod.price}</p><ul>${pp.faq.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul>`,
        jsonLd: [
          {
            '@type': 'Service',
            name: prod.name.en,
            alternateName: prod.name.bn,
            serviceType: pp.eyebrow.en,
            description: pp.lead.en,
            provider: { '@id': `${SITE}/#org` },
            areaServed: 'BD',
            offers: { '@type': 'Offer', price: prod.price, priceCurrency: 'BDT', url: `${SITE}${pp.path}` },
          },
          {
            '@type': 'FAQPage',
            mainEntity: pp.faq.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })),
          },
          crumbs([['HereWeGrow', '/'], ['Services', '/services'], [pp.eyebrow.en, pp.path]]),
        ],
        priority: 0.9,
      };
    }),
    ...Object.values(ABROAD_PAGES).map((ap): Page => ({
      path: ap.path,
      ...seo(ap.path),
      body: `<h1>${esc(ap.title.bn)}</h1><p>${esc(ap.lead.bn)}</p><p>${esc(ap.lead.en)}</p><ol>${ap.expect.map((e) => `<li><strong>${esc(e.title.bn)}</strong> ${esc(e.body.bn)}</li>`).join('')}</ol><ul>${ap.safety.map((x) => `<li>${esc(x.bn)}</li>`).join('')}</ul><p>${link(`/builder?preset=${ap.presetId}`, 'বিনামূল্যে সিভি বানান')} · ${link('/pro', 'Pro')} · ${link('/services', 'সিভি রাইটিং')}</p><ul>${ap.faq.map((f) => `<li><strong>${esc(f.q.bn)}</strong> ${esc(f.a.bn)}</li>`).join('')}</ul><p>সর্বশেষ যাচাই ${esc(ap.lastChecked)}</p>`,
      jsonLd: [
        {
          '@type': 'Article',
          headline: ap.title.en,
          alternativeHeadline: ap.title.bn,
          description: ap.lead.en,
          inLanguage: ['bn', 'en'],
          datePublished: ap.lastChecked,
          dateModified: ap.lastChecked,
          mainEntityOfPage: `${SITE}${ap.path}`,
          image: `${SITE}/og.jpg`,
          author: { '@type': 'Person', name: 'Daloyar Hassan Shishir', url: `${SITE}/about` },
          publisher: { '@id': `${SITE}/#org` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: ap.faq.map((f) => ({ '@type': 'Question', name: f.q.en, acceptedAnswer: { '@type': 'Answer', text: f.a.en } })),
        },
        crumbs([['HereWeGrow', '/'], ['CV builder', '/builder'], [ap.eyebrow.en, ap.path]]),
      ],
      priority: 0.9,
    })),
    { path: '/privacy', title: 'Privacy | HereWeGrow', description: 'How HereWeGrow handles your information.', body: '<h1>Privacy</h1>', priority: 0.3 },
    { path: '/terms', title: 'Terms | HereWeGrow', description: 'Terms for HereWeGrow services and templates.', body: '<h1>Terms</h1>', priority: 0.3 },
  ];

  list.push({
    path: '/guides',
    ...seo('/guides'),
    body: `<h1>ক্যারিয়ার গাইড</h1><ul>${GUIDES.map((g) => `<li>${link(`/guides/${g.slug}`, g.title.bn)}: ${esc(g.summary)}</li>`).join('')}</ul><h2>${esc(LETTER_LINKS_HEADING)}</h2><ul>${LETTER_LINKS.map((l) => `<li>${link(l.href, l.text)}</li>`).join('')}</ul>`,
    jsonLd: [crumbs([['HereWeGrow', '/'], ['Career guides', '/guides']])],
    priority: 0.8,
  });
  const blockHtml = (b: Block) =>
    'h2' in b ? `<h2>${esc(b.h2)}</h2>`
    : 'p' in b ? `<p>${esc(b.p)}</p>`
    : 'ul' in b ? `<ul>${b.ul.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
    : 'ol' in b ? `<ol>${b.ol.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`
    : `<p>${esc(b.tip)}</p>`;
  for (const g of GUIDES) {
    const url = `${SITE}/guides/${g.slug}`;
    list.push({
      path: `/guides/${g.slug}`,
      ...seo(`/guides/${g.slug}`),
      body: `<article lang="bn"><h1>${esc(g.title.bn)}</h1><p>${esc(g.summary)}</p>${g.body.map(blockHtml).join('')}<p>${link(g.cta.href, g.cta.label.bn)}</p>${g.related?.length ? `<h2>আরও পড়ুন</h2><ul>${g.related.map((r) => `<li>${link(r.href, r.label.bn)}</li>`).join('')}</ul>` : ''}</article>`,
      jsonLd: [
        {
          '@type': 'Article',
          headline: g.title.bn,
          alternativeHeadline: g.title.en,
          description: g.summary,
          inLanguage: 'bn',
          datePublished: g.date,
          dateModified: g.updated ?? g.date,
          mainEntityOfPage: url,
          image: `${SITE}/og.jpg`,
          author: { '@type': 'Person', name: 'Daloyar Hassan Shishir', url: `${SITE}/about` },
          publisher: { '@id': `${SITE}/#org` },
        },
        crumbs([['HereWeGrow', '/'], ['Career guides', '/guides'], [g.title.en, `/guides/${g.slug}`]]),
      ],
      priority: 0.8,
      lastmod: g.updated,
    });
  }

  // Marriage biodata: maker, hub and one page per layout
  const bioPreview = (slug: string) => `${SITE}${biodataPreview(slug)}`;
  list.push({
    path: BIODATA_MAKER_PATH,
    title: BIODATA_MAKER.title,
    description: BIODATA_MAKER.description,
    body: `<h1>${esc(BIODATA_MAKER.h1)}</h1><p>${esc(BIODATA_MAKER.description)}</p><p>${link(BIODATA_HUB_PATH, 'Biodata format for marriage: 10 designs')}</p>`,
    jsonLd: [
      { '@type': 'WebApplication', name: 'Marriage Biodata Maker', url: `${SITE}${BIODATA_MAKER_PATH}`, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: 0, priceCurrency: 'BDT' }, publisher: { '@id': `${SITE}/#org` } },
      crumbs([['HereWeGrow', '/'], ['Marriage biodata maker', BIODATA_MAKER_PATH]]),
    ],
    priority: 0.8,
    lastmod: BIODATA_UPDATED,
  });
  list.push({
    path: BIODATA_HUB_PATH,
    title: BIODATA_HUB.title,
    description: BIODATA_HUB.description,
    image: bioPreview(BIODATA_STYLES[0].slug),
    body: `<h1>${esc(BIODATA_HUB.h1)}</h1><p>${esc(BIODATA_HUB_BN[0])} ${esc(BIODATA_HUB_BN[1])}</p><ul>${BIODATA_STYLES.map((x) => `<li>${link(biodataStylePath(x.slug), `${x.name} marriage biodata`)}: ${esc(x.note)}</li>`).join('')}</ul><p>${link(BIODATA_MAKER_PATH, 'Open the biodata maker')} · ${link('/templates', 'Word marriage templates')}</p><h2>Questions about marriage biodata</h2><ul>${BIODATA_FAQ.map((f) => `<li><strong>${esc(f.q)}</strong> ${esc(f.a)}</li>`).join('')}</ul>`,
    jsonLd: [
      { '@type': 'CollectionPage', name: BIODATA_HUB.h1, url: `${SITE}${BIODATA_HUB_PATH}`, description: BIODATA_HUB.description, dateModified: BIODATA_UPDATED, publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'ItemList', itemListElement: BIODATA_STYLES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${biodataStylePath(x.slug)}`, name: `${x.name} marriage biodata` })) },
      crumbs([['HereWeGrow', '/'], ['Templates', '/templates'], ['Marriage biodata', BIODATA_HUB_PATH]]),
    ],
    priority: 0.9,
    lastmod: BIODATA_UPDATED,
    images: BIODATA_STYLES.map((x) => bioPreview(x.slug)),
  });
  for (const x of BIODATA_STYLES) {
    list.push({
      path: biodataStylePath(x.slug),
      title: x.seo.title,
      description: x.seo.description,
      image: bioPreview(x.slug),
      body: `<h1>${esc(x.seo.h1)}</h1><p>${esc(x.blurb)}</p><p>Best for ${esc(x.bestFor)}</p><p>${link(BIODATA_MAKER_PATH, 'Use this design in the biodata maker')} · ${link(BIODATA_HUB_PATH, 'All 10 marriage biodata formats')}</p>`,
      jsonLd: [
        { '@type': 'WebPage', name: x.seo.h1, url: `${SITE}${biodataStylePath(x.slug)}`, description: x.seo.description, dateModified: BIODATA_UPDATED, primaryImageOfPage: { '@type': 'ImageObject', url: bioPreview(x.slug), width: 600, height: 849 } },
        crumbs([['HereWeGrow', '/'], ['Templates', '/templates'], ['Marriage biodata', BIODATA_HUB_PATH], [x.name, biodataStylePath(x.slug)]]),
      ],
      priority: 0.7,
      lastmod: BIODATA_UPDATED,
      images: [bioPreview(x.slug)],
    });
  }

  // /cv-format-bd pillar (copy in shared/cvFormatPage.ts)
  list.push(cvFormatPage());

  // /free-cv-template: free Word, PDF and image CV downloads (copy in shared/freeCvPage.ts)
  list.push(freeCvPage());

  // /top-companies-salary-bangladesh: fresher salary guide (copy in shared/salaryPage.ts)
  list.push(salaryPage());

  // Bangla letter pages: cover letter, application letter, resignation letter (copy in shared/letterPages.ts)
  list.push(...letterPages());

  // Category buying-guide pages (noindex and out of the sitemap until CATEGORY_PAGES_LIVE is true)
  list.push(...categoryPages());

  // Europass-style CV: pillar, template hub and Word page (copy in shared/europassPages.ts)
  list.push(...europassPages());

  // Higher study CV: scholarship and academic pages plus a light hub (copy in shared/higherStudyPages.ts)
  list.push(...higherStudyPages());

  for (const t of TEMPLATES) {
    if (isRetired(t.id)) continue; // no page: the Worker answers 301
    const sector = SECTORS.find((s) => s.id === t.sector)!;
    const style = t.style === 'ats' ? { en: 'ATS-friendly', bn: 'ATS-ফ্রেন্ডলি' } : { en: 'designed', bn: 'ডিজাইনড' };
    const url = `${SITE}/templates/${t.id}`;
    const pageImages = Array.from({ length: shownPages(t) }, (_, i) => ({
      loc: `${url}/page-${i + 1}.webp`,
      title: `${t.title.en} — Page ${i + 1}`,
      caption: `${t.title.bn} (${t.title.en}) — Editable ${style.en} CV template page ${i + 1}`,
    }));
    if (hasAtsPreview(t.id)) {
      pageImages.push({
        loc: `${url}/ats-preview.webp`,
        title: `${t.title.en} — ATS Preview`,
        caption: `${t.title.bn} (${t.title.en}) — ATS-friendly companion preview`,
      });
    }
    const imageUrls = pageImages.map((img) => img.loc);
    list.push({
      path: `/templates/${t.id}`,
      ...seo(`/templates/${t.id}`),
      image: `${url}/page-1.webp`,
      body: templateBody(t),
      jsonLd: [
        {
          '@type': 'Product',
          name: t.title.en,
          alternateName: t.title.bn,
          sku: t.id,
          image: imageUrls,
          description: `Editable ${t.pages}-page ${style.en} CV template in Microsoft Word for ${sector.name.en.toLowerCase()} jobs in Bangladesh.`,
          brand: { '@type': 'Brand', name: 'HereWeGrow' },
          category: 'CV template',
          offers: {
            '@type': 'Offer',
            url,
            price: SINGLE_TEMPLATE_PRICE,
            priceCurrency: 'BDT',
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${SITE}/#org` },
            hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' },
            shippingDetails: {
              '@type': 'OfferShippingDetails',
              shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'BDT' },
              shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' },
              deliveryTime: {
                '@type': 'ShippingDeliveryTime',
                handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
                transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
              },
            },
          },
        },
        {
          '@type': 'ImageObject',
          contentUrl: `${url}/page-1.webp`,
          url,
          name: `${t.title.en} — Word CV Template Preview`,
          caption: `${t.title.bn} (${t.title.en}) — ${t.pages}-page ${style.en} CV template for ${sector.name.en.toLowerCase()} jobs in Bangladesh`,
          representativeOfPage: true,
        },
        crumbs([['HereWeGrow', '/'], ['CV templates', '/templates'], [t.title.en, `/templates/${t.id}`]]),
      ],
      priority: 0.8,
      lastmod: t.added && t.added > TEMPLATES_LASTMOD ? t.added : TEMPLATES_LASTMOD,
      images: pageImages,
      noindex: !shouldIndex(t) || (isVariant(t.id) && !!t.lib),
      canonical: isVariant(t.id) ? canonicalPathFor(t.id) : undefined,
    });
  }
  return list;
}

function sitemap(list: Page[]): string {
  const urls = list
    .filter((p) => !p.noindex && (!p.canonical || p.canonical === p.path))
    .map((p) => {
      const imgs = (p.images ?? [])
        .map((item) => {
          const img = typeof item === 'string' ? { loc: item } : item;
          return `<image:image><image:loc>${esc(img.loc)}</image:loc>${img.title ? `<image:title>${esc(img.title)}</image:title>` : ''}${img.caption ? `<image:caption>${esc(img.caption)}</image:caption>` : ''}</image:image>`;
        })
        .join('');
      return `  <url><loc>${SITE}${p.path}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}<priority>${p.priority.toFixed(1)}</priority>${imgs}</url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

/** The sitemap as the build writes it (used by tests). */
export const sitemapXml = () => sitemap(pages());

export function seoPages(): Plugin {
  let outDir = 'dist';
  return {
    name: 'hwg-seo-pages',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir;
    },
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8');
      // The empty shell, kept so the Worker can build blog pages from it (blog posts live in the database).
      writeFileSync(join(outDir, 'blog-shell.txt'), template);
      const list = pages();
      for (const p of list) {
        // "/templates/x" is written as templates/x.html so it is served without a trailing-slash redirect.
        const file = p.path === '/' ? join(outDir, 'index.html') : join(outDir, `${p.path}.html`);
        mkdirSync(dirname(file), { recursive: true });
        const html = renderPage(template, p);
        writeFileSync(file, p.noindex ? html.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>') : html);
      }
      // App-only pages (account, admin, payment result): the shell, kept out of search results
      const noindexShell = template.replace('</head>', '<meta name="robots" content="noindex,follow" /></head>');
      for (const path of APP_ONLY_PATHS) {
        const file = join(outDir, `${path}.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, noindexShell);
      }
      // The real 404 page: Cloudflare serves it with status 404 for any address that has no file (wrangler.toml: not_found_handling)
      writeFileSync(join(outDir, '404.html'), noindexShell.replace(/<title>[^<]*<\/title>/, '<title>Page not found | HereWeGrow</title>'));
      writeFileSync(join(outDir, 'sitemap.xml'), sitemap(list));
      // Retired template pages: 301 rules applied by Cloudflare before it serves any asset (the Worker is not reached for /templates/*).
      writeFileSync(join(outDir, '_redirects'), redirectsFile());
    },
  };
}
