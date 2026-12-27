// Static HTML for the home page, written into #root at build time so search engines see the same sections
// a visitor sees, without running JavaScript. Every sentence comes from data the site already holds
// (catalog prices, FAQ, steps, tools, guides, category pages), so nothing here can drift from the live page.
import { FAQ, STEPS } from '../src/content/faq';
import { PRODUCTS } from './catalog';
import { CATEGORY_PAGES, categoryPath } from './categoryCopy';
import { esc } from './pageHtml';
import { GUIDES } from './guides';
import { ON_SALE_COUNT } from './templateTiers';
import { HUB_TOOLS } from './toolsSeo';

const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const a = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`;
const taka = (n: number) => `৳${bnNum(n.toLocaleString('en-US'))}`;

/** Links to the main sections of the site, written as a plain overview. Only pages that are always live. */
const SECTIONS: [string, string][] = [
  ['/jobs', 'যাচাইকৃত চাকরির বিজ্ঞপ্তি (Verified Jobs)'],
  ['/job-circular-bangladesh', 'সরকারি ও ব্যাংক জব সার্কুলার ও অ্যালার্ট'],
  ['/templates', 'সিভি টেমপ্লেট'],
  ['/services', 'সিভি রাইটিং ও সার্ভিস'],
  ['/pro', 'HereWeGrow Pro পাস'],
  ['/tools', 'ফ্রি টুলস'],
  ['/builder', 'অনলাইন সিভি বিল্ডার'],
  ['/cover-letter', 'কভার লেটার ও আবেদনপত্র'],
  ['/tools/photo-signature-resizer', '৩০০×৩০০ ছবি ও স্বাক্ষর রিসাইজার'],
  ['/account', 'ফ্রি প্রোফাইল ও জব অ্যালার্ট'],
  ['/biodata', 'বিয়ের বায়োডাটা মেকার'],
  ['/guides', 'ক্যারিয়ার গাইড'],
  ['/careers', 'ক্যারিয়ার ও বেতন গাইড'],
  ['/blog', 'ব্লগ'],
  ['/europass-cv', 'ইউরোপাস সিভি'],
  ['/europass-cv-template-word', 'ইউরোপাস সিভি Word টেমপ্লেট'],
  ['/templates/category/europass-cv', 'ইউরোপাস-স্টাইল সিভি টেমপ্লেট'],
  ['/academic-cv', 'একাডেমিক সিভি ফরম্যাট'],
  ['/scholarship-cv', 'স্কলারশিপ সিভি ফরম্যাট'],
  ['/cv-for-gulf-jobs', 'গাল্ফ চাকরির সিভি'],
  ['/top-companies-salary-bangladesh', 'টপ কোম্পানির ফ্রেশার বেতন'],
  ['/interview-questions-bangladesh', 'ইন্টারভিউ প্রশ্ন ও উত্তর'],
  ['/about', 'আমাদের সম্পর্কে'],
  ['/contact', 'যোগাযোগ ও নিয়োগকর্তা পার্টনারশিপ'],
];

export const HOME_H1 = 'যাচাইকৃত চাকরির খবর, সিভি রাইটিং, টেমপ্লেট ও ফ্রি জব টুলস';

export const HOME_INTRO =
  'HereWeGrow বাংলাদেশের চাকরিপ্রার্থীদের জন্য একটি পূর্ণাঙ্গ ক্যারিয়ার প্ল্যাটফর্ম: যাচাইকৃত সরকারি, ব্যাংক, এনজিও ও কর্পোরেট চাকরির বিজ্ঞপ্তি, বিশেষজ্ঞের সিভি রাইটিং ও রিভিউ, Word সিভি টেমপ্লেট, আর সিভি চেকার, কভার লেটার ও ৩০০×৩০০ ছবি রিসাইজারের মতো ফ্রি টুলস। বিকাশ, নগদ বা রকেটে পেমেন্ট করা যায়।';

export const HOME_PATHS: { href: string; price: string; title: string; body: string }[] = [
  { href: '/templates', price: '৳২৯ থেকে', title: 'নিজে করুন', body: `ব্যাংক, কর্পোরেট, ইঞ্জিনিয়ারিং, শিক্ষকতা, ফ্রেশারসহ ${bnNum(ON_SALE_COUNT)}টি Word টেমপ্লেট। সাথে সাথে ডাউনলোড।` },
  { href: '/services', price: '৳১৯৯ থেকে', title: 'লিখিয়ে নিন', body: 'বিশেষজ্ঞ ২৪–৪৮ ঘণ্টায় আপনার সিভি রিভিউ বা নতুন করে লিখে দেন, সংশোধনসহ।' },
  { href: '/tools', price: 'ফ্রি', title: 'ফ্রি টুলস', body: 'অনলাইনে সিভি বানান, ১০০-এর মধ্যে স্কোর দেখুন, টেলিটক ফর্মের জন্য ছবি রিসাইজ করুন। সাইন-আপ লাগে না।' },
];

export function homeBody(): string {
  const services = PRODUCTS.filter((p) => p.kind === 'service');
  return [
    `<h1>${esc(HOME_H1)}</h1>`,
    `<p>${esc(HOME_INTRO)}</p>`,
    `<p>${a('/builder', 'ফ্রি সিভি বানান')} · ${a('/jobs', 'যাচাইকৃত চাকরির বিজ্ঞপ্তি দেখুন')} · ${a('/services', 'সার্ভিস ও দাম দেখুন')}</p>`,
    `<h2>যাচাইকৃত চাকরির খবর ও অ্যালার্ট</h2><p>${a('/jobs', 'সব চলমান চাকরির বিজ্ঞপ্তি')} · ${a('/jobs?filter=govt', 'সরকারি ও টেলিটক')} · ${a('/jobs?filter=bank', 'ব্যাংক')} · ${a('/jobs?filter=ngo', 'এনজিও ও UN')} · ${a('/jobs?filter=it', 'আইটি ও রিমোট')} · ${a('/account', 'প্রোফাইলে ফ্রি জব অ্যালার্ট পান')}</p>`,
    `<h2>তিনটি উপায়ে সিভি তৈরি</h2><ul>${HOME_PATHS.map((p) => `<li>${a(p.href, p.title)} (${esc(p.price)}): ${esc(p.body)}</li>`).join('')}</ul>`,
    `<h2>সার্ভিস ও দাম</h2><ul>${services.map((s) => `<li>${a('/services', s.name.bn)}, ${taka(s.price)}: ${esc(s.summary.bn)}</li>`).join('')}</ul>`,
    `<h2>ফ্রি টুলস</h2><ul>${HUB_TOOLS.map((t) => `<li>${a(t.href, t.name.bn)}: ${esc(t.body.bn)}</li>`).join('')}</ul>`,
    `<h2>কীভাবে কাজ করে</h2><ol>${STEPS.map((s) => `<li><strong>${esc(s.title.bn)}</strong>: ${esc(s.body.bn)}</li>`).join('')}</ol>`,
    `<h2>পেশা অনুযায়ী সিভি টেমপ্লেট</h2><ul>${CATEGORY_PAGES.map((c) => `<li>${a(categoryPath(c.slug), c.h1)}</li>`).join('')}</ul>`,
    `<h2>ক্যারিয়ার গাইড</h2><ul>${GUIDES.map((g) => `<li>${a(`/guides/${g.slug}`, g.title.bn)}</li>`).join('')}</ul>`,
    `<h2>জনপ্রিয় ক্যারিয়ার রোডম্যাপ ও সিভি নিয়ম</h2><p>${a('/careers/accountant', 'অ্যাকাউন্ট্যান্ট ক্যারিয়ার')} · ${a('/careers/bank-officer', 'ব্যাংক অফিসার')} · ${a('/careers/bcs-cadre-overview', 'বিসিএস ২৬ ক্যাডার')} · ${a('/careers/software-engineer', 'সফটওয়্যার ইঞ্জিনিয়ার')} · ${a('/careers/nurse', 'নার্স ও হেলথকেয়ার')} · ${a('/careers/sales-marketing-executive', 'সেলস ও মার্কেটিং')} · ${a('/careers/customer-service-executive', 'কাস্টমার সার্ভিস')} · ${a('/templates/creative-medical-assistant-bd', 'মেডিকেল অ্যাসিস্ট্যান্ট সিভি')} · ${a('/blog/cv-te-chobi-dewa-uchit-ki', 'সিভিতে ছবি দেওয়ার নিয়ম')} · ${a('/blog/cv-file-name-o-pdf-size', 'সিভি PDF সাইজ ও নাম')} · ${a('/blog/cv-font-ar-size', 'সিভি ফন্ট ও সাইজ')} · ${a('/blog/word-cv-vs-online-cv-builder', 'Word বনাম অনলাইন সিভি বিল্ডার')}</p>`,
    `<h2>যে প্রশ্নগুলো বেশি আসে</h2>${FAQ.map((f) => `<h3>${esc(f.q.bn)}</h3><p>${esc(f.a.bn)}</p>`).join('')}`,
    `<h2>পুরো সাইট এক নজরে</h2><ul>${SECTIONS.map(([h, t]) => `<li>${a(h, t)}</li>`).join('')}</ul>`,
  ].join('');
}

export const homeFaqLd = () => ({
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q.bn, acceptedAnswer: { '@type': 'Answer', text: f.a.bn } })),
});

export const homeServicesLd = () => ({
  '@type': 'ItemList',
  name: 'HereWeGrow সার্ভিস',
  itemListElement: PRODUCTS.filter((p) => p.kind === 'service').map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name.bn, url: 'https://herewegrow.pro/services' })),
});
