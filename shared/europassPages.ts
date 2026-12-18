// Copy and data for the Europass-style CV pages (Phase 1a), shared by the app (src/pages/EuropassPages.tsx),
// the build-time prerender (scripts/seo.ts) and the search titles (shared/seo.ts) so all three always say the same thing.
//   /europass-cv                      pillar guide + free builder
//   /templates/category/europass-cv   hub listing the Europass-style Word templates
//   /europass-cv-template-word        Word template page
// Rules: say "Europass-style", never "official"; no Europass logo or EU flag; no promises of jobs, visas, admission or scholarships.
// Europass is run by the European Union. Re-check the sources below and update EUROPASS_CHECKED before each edit goes live.

import { PRODUCTS, SUPPORT_WHATSAPP } from './catalog';
import { PLANS, templatePrice } from './plans';
import { SINGLE_TEMPLATE_PRICE, TEMPLATES, type Template } from './templates';
import { isListed, isRetired, isVariant } from './templateTiers';
import { bdt, blockText, wordCount, type Block, type Choice, type Faq, type Source } from './seoPage';

export { blockText, wordCount };
export type { Block, Choice, Faq, Source };

export const EUROPASS_UPDATED = '2026-11-29';
export const EUROPASS_CHECKED = '2026-11-29';

export const EUROPASS_PILLAR_PATH = '/europass-cv';
export const EUROPASS_HUB_PATH = '/templates/category/europass-cv';
export const EUROPASS_WORD_PATH = '/europass-cv-template-word';
export const EUROPASS_PATHS = [EUROPASS_PILLAR_PATH, EUROPASS_HUB_PATH, EUROPASS_WORD_PATH] as const;
/** The builder preset belongs to the builder team; this page only links to it. */
export const EUROPASS_BUILDER_HREF = '/builder?preset=europass';
export const EUROPASS_PRESET_ID = 'europass';

export const EUROPASS_AUTHOR = { name: 'Daloyar Hassan Shishir', url: 'https://www.dhshishir.com' } as const;
export const EUROPASS_UNOFFICIAL = 'Unofficial: not affiliated with Europass or the European Union.';
export const EUROPASS_PRIVACY = 'Privacy: the CV form is filled in your browser and kept on your device. We do not send your CV details to a server.';
export const EUROPASS_BN_KEYWORD = 'ইউরোপাস সিভি';

/** The one template left out of the download list (owner decision). Its variants stay on sale, but are not listed either. */
export const EUROPASS_EXCLUDED_IDS: readonly string[] = ['hwg-cv-europass-europass-003'];

/**
 * Library thumbnails (thumb.webp and page-1.webp) that show the Europass logo and EU flag in the top corner.
 * Checked by eye on 2026-11-19. Rule: no Europass logo or EU flag on these pages, so these are listed only when no clean template exists.
 */
export const EUROPASS_LOGO_FLAGGED_IDS: readonly string[] = [
  'hwg-cv-europass-europass-010', 'hwg-cv-europass-europass-015', 'hwg-cv-europass-europass-016',
  'hwg-cv-europass-europass-001', 'hwg-cv-europass-europass-002', 'hwg-cv-europass-europass-003', 'hwg-cv-europass-europass-009', 'hwg-cv-europass-europass-011',
  'hwg-cv-europass-europass-004', 'hwg-cv-europass-europass-007',
];

/** Our own preview of the builder preset (sample data, no logo, no flag). Rendered from the real layout; see public/europass. */
/** Social share image for all three pages: 1200 x 630, our own layout, no logo or flag. */
export const EUROPASS_OG = { src: '/europass/europass-style-cv-og-1200x630.jpg', w: 1200, h: 630 } as const;

/** Our own preview of the builder preset (sample data, no logo, no flag). Rendered from the real layout; see public/europass. */
export const EUROPASS_PREVIEW = {
  src: '/europass/europass-style-cv-preview-a4.webp', w: 1588, h: 2246,
  thumb: '/europass/europass-style-cv-preview-a4-thumb.webp', tw: 360, th: 509,
  alt: 'ইউরোপাস সিভি: Europass-style CV made in the HereWeGrow builder, page 1 preview with profile, work, education and a CEFR language grid (sample data)',
  caption: 'Europass-style layout made in our builder. Sample data (invented).',
} as const;

export const EUROPASS_EXAMPLES = [
  {
    id: 'student-higher-study',
    src: '/europass/example-1-student-higher-study.webp',
    docx: '/europass/example-1-student-higher-study.docx',
    w: 640,
    h: 905,
    badge: 'Student & Higher Study',
    title: 'Academic & Research Europass CV',
    bestFor: 'MSc, PhD, Erasmus+ & European scholarship applicants (with IELTS & CEFR grid).',
    formats: 'Free Word (.docx) & PDF',
    alt: 'ইউরোপাস সিভি স্যাম্পল: Student and Higher Study Europass-style CV example with CEFR language grid',
  },
  {
    id: 'skilled-technical',
    src: '/europass/example-2-skilled-technical.webp',
    docx: '/europass/example-2-skilled-technical.docx',
    w: 640,
    h: 905,
    badge: 'Skilled & Technical',
    title: 'Engineering & Trade Europass CV',
    bestFor: 'Technicians, electricians, welders & skilled trade applicants for Europe or Middle East.',
    formats: 'Free Word (.docx) & PDF',
    alt: 'ইউরোপাস সিভি ফরমেট: Skilled Technical and Engineering Europass-style CV example',
  },
  {
    id: 'hospitality-service',
    src: '/europass/example-3-hospitality-service.webp',
    docx: '/europass/example-3-hospitality-service.docx',
    w: 640,
    h: 905,
    badge: 'Hospitality & Service',
    title: 'Modern Sidebar Europass CV (Photo Optional)',
    bestFor: 'Hotel front desk, retail, customer service & F&B roles with clean sidebar layout.',
    formats: 'Free Word (.docx) & PDF',
    alt: 'ইউরোপাস সিভি: Modern two-column Hospitality and Service Europass-style CV example',
  },
  {
    id: 'corporate-ats',
    src: '/europass/example-4-corporate-ats.webp',
    docx: '/europass/example-4-corporate-ats.docx',
    w: 640,
    h: 905,
    badge: 'Corporate & ATS',
    title: 'Minimalist Text-Only Europass CV',
    bestFor: 'Supply chain, finance, IT & management portals requiring clean ATS-readable text.',
    formats: 'Free Word (.docx) & PDF',
    alt: 'ইউরোপাস সিভি: ATS-friendly Corporate and Management Europass-style CV example',
  },
] as const;

export interface PageSeo { title: string; description: string; h1: string }

export const EUROPASS_SEO: Record<(typeof EUROPASS_PATHS)[number], PageSeo> = {
  [EUROPASS_PILLAR_PATH]: {
    title: 'ইউরোপাস সিভি (Europass CV) ফরম্যাট ২০২৬ – Word & PDF ডাউনলোড',
    description: 'ইউরোপাস সিভি (Europass CV) তৈরি করার নিয়ম ও ৪টি ফ্রি Word (.docx) টেমপ্লেট। ইউরোপিয়ান সিভি ফরমেট, CEFR ভাষা লেভেল ও ফ্রি অনলাইন মেকার।',
    h1: 'Europass CV (ইউরোপাস সিভি): Free Europass-Style CV Maker & Word Templates',
  },
  [EUROPASS_HUB_PATH]: {
    title: 'Europass Style CV Templates: Word + PDF - HereWeGrow',
    description: 'Browse Europass-style CV templates. Pick a layout, edit free in the builder, export PDF or Word with Pro. Made for students and job seekers in Bangladesh.',
    h1: 'Europass Style CV Templates',
  },
  [EUROPASS_WORD_PATH]: {
    title: 'Europass CV Template Word: Free Style Download - HWG',
    description: 'Europass-style CV templates in editable Word and PDF. Clean European layout, no logo, easy to edit. Preview before download. Not official Europass.',
    h1: 'Europass CV Template Word (ইউরোপাস সিভি টেমপ্লেট)',
  },
};

export function europassSeo(path: string): PageSeo | undefined {
  return (EUROPASS_SEO as Record<string, PageSeo>)[path];
}

/** Europass pages read on 2026-11-29 (the pages show no dates of their own). Claims in the blocks below name the page and this date. */
export const EUROPASS_READ = '29 November 2026';
export const EUROPASS_URLS = {
  create: 'https://europass.europa.eu/en/create-europass-cv',
  faq: 'https://europass.europa.eu/en/faq',
  profile: 'https://europass.europa.eu/en/how-complete-my-europass-profile',
  home: 'https://europass.europa.eu/en',
} as const;

export const EUROPASS_SOURCES: Source[] = [
  { title: 'Create your Europass CV (read 29 Nov 2026; page shows no date)', url: EUROPASS_URLS.create },
  { title: 'EU site: Frequently Asked Questions (read 29 Nov 2026; pages 1 and 2, no date shown)', url: EUROPASS_URLS.faq },
  { title: 'How to complete my Europass profile (read 29 Nov 2026; no date shown)', url: EUROPASS_URLS.profile },
  { title: 'EU portal home page: CV, cover letter and profile tools (read 29 Nov 2026)', url: EUROPASS_URLS.home },
  { title: 'EU site: CEFR language self-assessment grid (PDF, copyright 2004-2020)', url: 'https://europass.europa.eu/system/files/2020-05/CEFR%20self-assessment%20grid%20EN.pdf' },
  { title: 'Council of Europe: the CEFR levels (A1 to C2) (not re-opened on 29 Nov 2026)', url: 'https://www.coe.int/en/web/common-european-framework-reference-languages/level-descriptions' },
  { title: 'ENIC-NARIC networks: recognition of foreign qualifications (not re-opened on 29 Nov 2026)', url: 'https://www.enic-naric.net/' },
];


// ---------- Prices, taken from the real constants (never typed by hand) ----------
const PRO_YEAR = PLANS.find((p) => p.id === 'pro-365')!;
const PRO_SHORT = PLANS.filter((p) => p.templateOff < 100 && p.templateOff > 0);
const PRO_FROM = Math.min(...PLANS.map((p) => p.price));
export const EUROPASS_PRICES = {
  single: bdt(SINGLE_TEMPLATE_PRICE),
  proFrom: bdt(PRO_FROM),
  proShortTemplate: bdt(templatePrice(SINGLE_TEMPLATE_PRICE, PRO_SHORT[0]?.id ?? null)),
  proYear: bdt(PRO_YEAR.price),
  /** True when a 1-year Pro pass makes templates free. */
  proYearFree: PRO_YEAR.templateOff >= 100,
};

// ---------- Hub: the templates ----------
export interface HubTemplate {
  id: string;
  path: string;
  name: string;
  pages: number;
  color: string;
  thumb: string;
  full: string;
  w: number;
  h: number;
  fullW: number;
  fullH: number;
}

/** Europass templates that may be listed: on sale, a lead (not a variant), and not the excluded one. Same rules as the Templates page (shared/templateTiers.ts). */
export function europassHubTemplates(): HubTemplate[] {
  const all = europassHubCandidates();
  const clean = all.filter((t) => !EUROPASS_LOGO_FLAGGED_IDS.includes(t.id));
  return clean.length > 0 ? clean : all;
}

function europassHubCandidates(): HubTemplate[] {
  return TEMPLATES.filter((t: Template) => t.hub === 'europass' && !isRetired(t.id) && !isVariant(t.id) && isListed(t.id) && !EUROPASS_EXCLUDED_IDS.includes(t.id))
    .sort((a, b) => a.pages - b.pages || a.id.localeCompare(b.id))
    .map((t) => ({
      id: t.id,
      path: `/templates/${t.id}`,
      name: `Europass-style CV, ${(t.color ?? 'blue').toLowerCase()}, ${t.pages} ${t.pages === 1 ? 'page' : 'pages'}${t.photo ? ', with photo' : ''}`,
      pages: t.pages,
      color: t.color ?? 'Blue',
      thumb: `/templates/${t.id}/thumb.webp`,
      full: `/templates/${t.id}/page-1.webp`,
      w: 360,
      h: 466,
      fullW: 640,
      fullH: 829,
    }));
}

export const imageAlt = (t: HubTemplate) => `ইউরোপাস সিভি: ${t.name}, page 1 preview (sample layout)`;

// ---------- Pillar: /europass-cv ----------
export const PILLAR_ANSWER =
  'A Europass CV (ইউরোপাস সিভি) is a standard CV layout from the European Union’s Europass service. It lists your details, work, education and skills in a fixed order, with languages rated on the CEFR scale from A1 to C2. It suits many European applications, but it is optional unless the employer or programme asks for it.';

export const PILLAR_INTRO = [
  'Applying for a job, internship or course in Europe, and the advert says “send a Europass CV”? This guide explains what that means, what goes in each section, how to rate your languages honestly, and what to change if you are applying from Bangladesh. You can build one free on your phone, or open an editable Word file.',
  'সংক্ষেপে বাংলায়: Europass CV হলো ইউরোপীয় ইউনিয়নের ইউরোপাস সেবার একটি স্ট্যান্ডার্ড সিভি, যেখানে ব্যক্তিগত তথ্য, কাজের অভিজ্ঞতা, শিক্ষা, ভাষা ও ডিজিটাল দক্ষতা নির্দিষ্ট ক্রমে সাজানো থাকে। ইউরোপে চাকরি, ইন্টার্নশিপ বা মাস্টার্সে আবেদনের সময় অনেক প্রতিষ্ঠান এই ধাঁচের সিভি পছন্দ করে, তবে বিজ্ঞপ্তিতে না চাইলে এটি বাধ্যতামূলক নয়। এই পেজে দেখানো আছে কোন সেকশনে কী লিখবেন, ভাষার স্তর (A1 থেকে C2) কীভাবে দেবেন, বাংলাদেশ থেকে আবেদনে কী বাদ দেবেন, আর ইউরোপাসের ওয়েবসাইটে সিভি বানানোর ধাপ আজ কেমন, যা আমরা ২৯ নভেম্বর ২০২৬ তারিখে দেখে নিয়েছি।',
];

export const PILLAR_BLOCKS: Block[] = [
  {
    id: 'what-is',
    h2: 'What is a Europass CV (ইউরোপাস সিভি)?',
    p: [
      'Europass is a set of free online tools run by the European Union to help people present their skills and qualifications in a way that is easy to compare across countries. The best-known tool is the Europass CV: one clean layout, the same sections in the same order, so a recruiter in Spain and a university in Poland can find your details quickly.',
      'This page is about the layout and the habits that make it work. Our builder makes a CV in the same style: it follows the same section order and the same language-level scale, but it is our own design, not a file made by the EU. If an employer insists on the EU’s own editor, use that at europass.europa.eu. Everything you learn here carries over.',
    ],
  },
  {
    id: 'official-now',
    h2: 'What the Europass website says now (checked 29 Nov 2026)',
    p: [
      'We opened europass.europa.eu on 29 November 2026 and read its CV creation page, FAQ and profile page. None of these pages shows a date, so the date here is the day we read them. The site can change its tools, so check it before you rely on a detail.',
    ],
    ul: [
      'Profile first. The site asks you to build a profile with your education, training, work experience and skills. From that profile you make one or many CVs by choosing what to include and a design (“Create your Europass CV”, read 29 Nov 2026).',
      'A guest can use the online editor, but a guest cannot keep a permanent profile or use My Library. Guest data is kept for 48 hours after your last visit. To register you need an EU Login, made with an email address and password and confirmed by a link (Europass FAQ, read 29 Nov 2026; profile page, read 29 Nov 2026).',
      'Download: the FAQ says you can currently save a CV as a PDF. It does not mention a Word download. If you want a Word file you can keep editing, see our Word template page (Europass FAQ, read 29 Nov 2026).',
      'Languages: the FAQ lists 31 languages, including English. Bangla is not on the list, so write your CV in English or in the employer’s language (Europass FAQ, read 29 Nov 2026).',
      'Old files: CVs saved earlier as PDF or XML can be imported. Files in Word or ODF format cannot be imported (Europass FAQ, read 29 Nov 2026).',
      'Photo: the FAQ says a photo must be a PNG or JPG file smaller than 20 MB. It does not say whether you should include one, so follow the advert (Europass FAQ, read 29 Nov 2026).',
      'Writing advice: the same CV creation page has a short section called “How to create a good CV”, with headings on presenting your experience clearly, tailoring your CV, readability, reverse chronological order and final polishing. We could not read the text under those headings, so we do not quote it.',
    ],
    source: { title: 'EU website: CV creation page', url: 'https://europass.europa.eu/en/create-europass-cv', checked: '29 November 2026' },
  },
  {
    id: 'sections',
    h2: 'Europass CV format: the sections in the usual order',
    p: ['The exact boxes change when the EU updates its editor, but a CV in this layout normally runs like this:'],
    ol: [
      'Personal information: full name as in your passport, phone with country code (+880), email, city and country. Date of birth, nationality and photo are optional.',
      'Short profile: two or three lines on who you are and what you are applying for. Write it for the job in front of you.',
      'Work experience: newest first, with month and year, job title, employer, city and country, then the main tasks and results in short lines.',
      'Education and training: newest first, with dates, qualification, institution, country and the grading scale you were marked on.',
      'Language skills: your mother tongue first, then other languages rated A1 to C2 for understanding, speaking and writing.',
      'Digital skills: the tools you really use, such as Excel, Word, Canva, accounting software or coding languages, with a level for each.',
      'Other skills: communication, teamwork, organisation and any job-related skills, each tied to something you did.',
      'Additional information: volunteering, projects, publications, certificates, driving licence and references on request.',
    ],
  },
  {
    id: 'bn-guide',
    h2: 'বাংলায় ব্যাখ্যা: Europass CV-এর সেকশনগুলো কীভাবে লিখবেন',
    p: ['উপরের তালিকার প্রতিটি সেকশন বাংলাদেশের একজন আবেদনকারীর জন্য সহজ কথায়:'],
    ul: [
      'ব্যক্তিগত তথ্য: পাসপোর্টে যেমন আছে তেমন পুরো নাম, +৮৮০ কোডসহ ফোন নম্বর, ইমেইল, শহর ও দেশ। বাবার নাম, NID নম্বর বা ধর্ম লিখতে হবে না।',
      'প্রোফাইল (ছোট পরিচিতি): দুই-তিন লাইনে লিখুন আপনি কে এবং কোন কাজ চাইছেন। প্রতিটি আবেদনের জন্য এই অংশ নতুন করে লিখুন।',
      'কাজের অভিজ্ঞতা: সবচেয়ে নতুন কাজ আগে। মাস ও বছর, পদের নাম, প্রতিষ্ঠান, শহর ও দেশ লিখে দুই-তিন লাইনে বলুন কী করেছেন এবং কতটা (যেমন “দৈনিক প্রায় ৪০ জন গ্রাহককে সেবা দিয়েছি”)।',
      'শিক্ষা ও প্রশিক্ষণ: ডিগ্রির নাম, প্রতিষ্ঠান, দেশ ও সাল। ফলাফল যে স্কেলে পেয়েছেন সেভাবেই লিখুন, যেমন “সিজিপিএ ৩.৪৫, ৪.০০-এর মধ্যে”। নিজে ইউরোপীয় গ্রেডে রূপান্তর করবেন না।',
      'ভাষা: মাতৃভাষা বাংলা আগে, তারপর ইংরেজি বা অন্য ভাষা। প্রতিটি ভাষায় শোনা, পড়া, কথোপকথন, বলা ও লেখার জন্য আলাদা করে A1 থেকে C2 স্তর দিন। সার্টিফিকেট থাকলে স্তরের পাশে স্কোরও লিখুন।',
      'ডিজিটাল ও অন্যান্য দক্ষতা: যে টুল সত্যিই চালাতে পারেন তা-ই লিখুন, যেমন Excel, Word বা Canva। দক্ষতার পাশে সত্যিকারের একটি কাজের উদাহরণ থাকলে ভালো।',
      'ছবি: ঐচ্ছিক। বিজ্ঞপ্তিতে চাইলে দিন, না চাইলে বাদ দিন। Europass-এর FAQ অনুযায়ী (পড়া হয়েছে ২৯ নভেম্বর ২০২৬) ছবি PNG বা JPG ফাইল হতে হবে এবং ২০ MB-এর কম হতে হবে। ছবির সাইজ ঠিক করতে আমাদের পাসপোর্ট সাইজ ছবির টুল কাজে লাগবে।',
    ],
    source: { title: 'Europass: Frequently Asked Questions (photo, languages)', url: 'https://europass.europa.eu/en/faq', checked: '29 November 2026' },
  },
  {
    id: 'cefr',
    h2: 'CEFR language levels explained',
    p: [
      'The Common European Framework of Reference for Languages, or CEFR, gives every language the same six levels. It asks you to rate yourself for listening, reading, spoken interaction, spoken production and writing, because many people read well but speak less confidently. Be honest: interviews and tests often follow the CV.',
    ],
    table: {
      head: ['Level', 'Name', 'What it means in plain words'],
      rows: [
        ['A1', 'Beginner', 'You can use familiar everyday phrases and introduce yourself.'],
        ['A2', 'Elementary', 'You can handle simple, routine exchanges and describe your background in basic terms.'],
        ['B1', 'Intermediate', 'You can follow the main points on familiar topics and write simple connected text.'],
        ['B2', 'Upper intermediate', 'You can understand complex texts, talk with native speakers without strain and explain your views.'],
        ['C1', 'Advanced', 'You can use the language flexibly for work and study, with fluent, well-organised speech and writing.'],
        ['C2', 'Proficient', 'You can understand almost everything and express yourself precisely, even in complex situations.'],
      ],
    },
  },
  {
    id: 'cefr-tests',
    h2: 'Tests are not levels',
    p: [
      'IELTS, TOEFL, PTE and Duolingo scores are not CEFR levels. Test providers publish their own comparison tables, and they change, so check the current one. On the CV, write the level you judge yourself to be and add the test result next to it, for example “English: B2, IELTS 6.5 (2025)”. Bangla is your mother tongue, so list it first. Hindi, Urdu, Arabic or any other language you really use belongs in the list too.',
    ],
  },
  {
    id: 'vs-bd',
    h2: 'Europass-style CV vs a usual Bangladeshi CV',
    p: ['Most Bangladeshi CVs follow a local habit that does not travel well. The differences are small but they show.'],
    table: {
      head: ['Topic', 'Usual Bangladeshi CV', 'This layout'],
      rows: [
        ['Family details', 'Father’s name, mother’s name, siblings', 'Left out. Employers do not need them to judge your work.'],
        ['Identity numbers', 'NID or passport number', 'Left out. Share only when you are asked, later.'],
        ['Religion, marital status, blood group', 'Often listed', 'Left out unless the job needs it.'],
        ['Objective line', 'General line about a “reputed organisation”', 'A short, specific profile for this job.'],
        ['Order', 'Education first', 'Newest first. Work first if you have experience, education first if you are a fresher.'],
        ['Languages', '“Bangla, English: good”', 'Levels A1 to C2 for each skill.'],
        ['Photo', 'Passport-size photo is usual', 'Optional. Depends on the country and the advert.'],
      ],
    },
  },
  {
    id: 'bangladesh',
    h2: 'Bangladesh specifics: what to change before you send',
    ul: [
      'Write your name exactly as in your passport, with a phone number in +880 format and an email address that sounds professional.',
      'Photo: common in some European countries and unusual in others (our general advice, not a rule). Follow the advert. If you add one, use a plain background and a clear face. On the site the file must be PNG or JPG and under 20 MB (Europass FAQ, read 29 Nov 2026).',
      'Grades: write the scale as you were marked, for example “CGPA 3.45 out of 4.00” or “GPA 5.00 out of 5.00 (HSC)”. Do not convert it to a European grade yourself. The receiving school or employer decides how to read it.',
      'Qualification recognition is a separate step. The ENIC-NARIC networks explain how each country treats foreign qualifications. A CV does not replace it.',
      'Employer names: a recruiter abroad may not know your company. Add a short line such as “garment exporter, Gazipur” or “private commercial bank, Dhaka”.',
      'Dates: month and year for every job and course. Explain any gap in one honest line, for example “family care” or “full-time exam preparation”.',
      'Salary: leave out expected salary unless the advert asks for it.',
      'File: send a PDF named like Name_CV.pdf, and keep your Word file for edits.',
    ],
  },
  {
    id: 'sample',
    h2: 'Before and after (Sample data (invented))',
    p: [
      'Sample data (invented). The person below is made up, to show how the same facts read better.',
      'Before: “Objective: To work in a reputed company where I can use my skills. Experience: Customer service. Languages: Bangla, English good.”',
      'After: “Customer support officer with three years in telecom retail in Dhaka. Handled about 40 customer visits a day, solved SIM and billing problems, and trained two new colleagues. Languages: Bangla (mother tongue); English B2 (listening C1, reading B2, speaking B2, writing B1). Digital skills: Excel (good), CRM software (good).”',
      'The second version says what the person did, how much, and where. It also rates each language skill instead of writing “good”.',
    ],
  },
  {
    id: 'worked-example',
    h2: 'Full worked example of a Europass style CV, section by section (sample data (invented))',
    p: [
      'Sample data (invented). The person, employer and numbers below are made up, so do not copy them. This is how a BBA graduate applying for a master’s place in Europe could fill each section, in English because the CV is for a European reader. It is a Europass CV English example in the usual order, with Bangla notes in brackets.',
    ],
    table: {
      head: ['Section', 'Sample entry (invented)'],
      rows: [
        ['Personal information (ব্যক্তিগত তথ্য)', 'Nusrat Jahan (sample name) | +880 1XXX-XXXXXX | nusrat.sample@example.com | Dhaka, Bangladesh. No father’s name, NID or religion.'],
        ['Profile (পরিচিতি)', 'BBA graduate in marketing with a one-year internship in digital marketing. Looking for a master’s place in marketing management where I can use data analysis and campaign planning.'],
        ['Work experience (কাজের অভিজ্ঞতা)', 'Jul 2025 – Jun 2026 | Digital marketing intern | Sample Agency Ltd, Dhaka, Bangladesh. Planned and scheduled about 20 social media posts a month; tracked results in Excel and reported every week to the team lead; helped run two small ad campaigns.'],
        ['Education (শিক্ষা)', '2021 – 2025 | BBA (Marketing) | Sample University, Dhaka, Bangladesh | CGPA 3.52 out of 4.00. 2019 – 2021 | HSC (Business Studies) | Sample College, Dhaka, Bangladesh | GPA 5.00 out of 5.00.'],
        ['Language skills (ভাষা)', 'Mother tongue: Bangla. English: listening C1, reading C1, spoken interaction B2, spoken production B2, writing B2 (IELTS 7.0, 2025, sample score).'],
        ['Digital skills (ডিজিটাল দক্ষতা)', 'Excel (pivot tables): good. Canva: good. Google Analytics basics: basic.'],
        ['Other skills (অন্যান্য দক্ষতা)', 'Teamwork: led a five-member team for a university club event. Presenting: gave a ten-minute project talk to 40 students.'],
        ['Additional information (অতিরিক্ত তথ্য)', 'Volunteering: 40 hours at a sample literacy NGO, 2023. References on request.'],
      ],
    },
  },
  {
    id: 'editor',
    h2: 'Create Europass CV online: the editor steps we checked',
    p: [
      'These steps come from the pages we read on 29 November 2026. If you only need a CV made on your phone, you can also use our free builder, which makes a similar layout and is not the EU’s tool.',
    ],
    ol: [
      'Open europass.europa.eu and choose “Create your Europass CV”. The page links to a profile wizard and to the CV editor.',
      'Decide how to start. Registered users sign in with EU Login and keep a profile and a Library. A guest can use the online editor, but the data is kept only 48 hours after the last visit.',
      'Fill in your profile: education and training, work experience, language skills and digital skills (the basic profile on the Europass profile page). You can add projects, achievements and other skills later.',
      'Create the CV from your profile: choose the information to include and pick a layout from the list of templates.',
      'Download the CV (the FAQ says as a PDF) or, if you are registered, store it in your Library. Your CV can be updated later, so keep your profile current. If you searched for a curriculum vitae Europass online, this is the page you want.',
    ],
    source: { title: 'EU website: CV creation, FAQ and profile pages', url: 'https://europass.europa.eu/en/create-europass-cv', checked: '29 November 2026' },
  },
  {
    id: 'editor-limits',
    h2: 'What we did not verify on the editor',
    p: [
      'The pages we read do not list the exact names of the editor’s sections or buttons, the number of templates, or the file name of the PDF. We have not described them. Open the editor and follow what is on your screen. We also did not sign in or test the editor ourselves.',
    ],
  },
  {
    id: 'how',
    h2: 'How to make one in about ten minutes',
    ol: [
      'Open the free builder with the Europass-style layout already chosen.',
      'Fill in your details, jobs, education and languages. Pick levels from the CEFR list.',
      'Check the preview for gaps, spelling and dates, then download the PDF. It is free with a small footer mark; Pro removes the mark and adds Word export.',
    ],
    p: ['Not sure about your CV? Run it through the free CV checker before you send it.'],
  },
  {
    id: 'not-needed',
    h2: 'When you do NOT need a Europass CV',
    p: ['Honest answer: often. This style is a good default for Europe, but it is not a rule.'],
    ul: [
      'The employer or programme gives its own form or template. Use theirs.',
      'The advert asks for a “resume” in a different style, which is common for jobs in North America. Follow that style.',
      'You are applying for a research or academic post, where a longer academic CV is normal.',
      'You are applying for a job in Bangladesh. Local employers and job portals use their own formats.',
      'The advert says nothing. Then any clear, honest, well-organised CV works. This layout is one good option.',
    ],
  },
  {
    id: 'mistakes',
    h2: 'Common mistakes to avoid',
    ul: [
      'Rating every language C2. Recruiters notice, and an interview can show it.',
      'Listing every course you ever took. Keep what supports this application.',
      'Leaving unexplained gaps in dates.',
      'Sending one CV to every employer. Change the profile line and the order of skills for each job.',
      'Copying paragraphs from a sample. Use your own words and numbers.',
      'Expecting a CV to decide the result. A tidy CV helps people read your story; it does not decide a job, a place or a scholarship.',
    ],
  },
  {
    id: 'cover-letter',
    h2: 'Europass cover letter and a letter written by you',
    p: [
      'The Europass home page also lists a Create Cover Letter tool, which lets you make, store and share cover letters (read 29 Nov 2026). You do not have to use it. Many applicants write the letter in a normal document, and our cover letter page shows the structure with Bangla and English formats.',
    ],
  },
  {
    id: 'checklist',
    h2: 'Before you send: closing checklist',
    ul: [
      'The advert asks for a Europass layout, or says nothing. If it gives its own form, you used that form.',
      'Your name matches your passport, and the phone number starts with +880.',
      'Dates are month and year for every job and course, and each gap has one honest line.',
      'Every language has a level for listening, reading, spoken interaction, spoken production and writing. Test scores sit next to the level.',
      'Grades are written on the scale you were marked on, not converted.',
      'No father’s name, NID number, religion or expected salary unless the advert asks.',
      'The profile line and the order of skills fit this job.',
      'A photo is included only if the advert wants one, and it is PNG or JPG if you upload it on the site.',
      'You saved a PDF with a clear file name and opened it on your phone.',
      'The cover letter matches the CV, with the same dates and job titles.',
    ],
  },
];

export const PILLAR_FAQ: Faq[] = [
  { q: 'Is a Europass CV free?', a: 'The Europass home page calls its profile free (read 29 Nov 2026), so the EU’s own editor does not need a payment from you. Our builder is free to start too: you can build the CV and download a PDF without signing up, with a small footer mark. A Pro pass removes the mark and adds Word export.' },
  { q: 'Do I need a Europass CV to apply in Europe?', a: 'Usually not. Most employers accept any clear CV. Use the Europass layout when the advert asks for it, or when you want a familiar structure. If the advert names a different format, follow the advert.' },
  { q: 'Should I add a photo?', a: 'It is optional. Photos are common in some countries and unusual in others, so check the advert and the country. If you add one, keep it plain and professional.' },
  { q: 'How do I rate my languages if I have no certificate?', a: 'Use the CEFR self-assessment grid and rate each skill honestly: listening, reading, spoken interaction, spoken production and writing. If you have a test score, write it next to the level.' },
  { q: 'Is the HereWeGrow CV the same as the EU’s file?', a: 'No. It is a Europass-style CV: the same section order and language scale in our own design. We are not connected to Europass or the European Union. If an employer needs the file from the EU’s editor, make it there.' },
  { q: 'How long should a Europass-style CV be?', a: 'Two pages are common. One page is enough for a fresher with little experience. Cut anything that does not help this application.' },
  { q: 'Is “euro pass cv” or “eurocompass cv” the same thing as a Europass CV?', a: 'Yes. People type the name in many ways, and searches such as europassi cv, euro pass curriculum vitae, create euro pass cv or euro pass cv create all lead to the same place: the Create your Europass CV page on the EU’s website. When you write to an employer, spell it Europass.' },
  { q: 'Is there a free Europass CV maker, and how is it different from the EU’s editor?', a: 'Names such as euro cv maker or euro pass cv maker usually mean the editor on the EU’s website, which you can use as a guest or registered user. Our free builder is a different tool: it makes a similar layout in our own design and is not connected to Europass.' },
  { q: 'Where is the Europass CV editor, and how does a Europass CV download work?', a: 'The editor is linked from the CV creation page. After you build the CV you can download it to your device; the FAQ says a CV can currently be saved as a PDF (read 29 Nov 2026). Registered users can also keep it in their Library.' },
  { q: 'Is there a Europass CV sample, or a curriculum vitae English Europass example, that I can follow?', a: 'Yes. The worked example above is in English, with invented data, and suits a master’s or a job application. It is a curriculum vitae Europass example to learn the order from, not to copy word for word.' },
  { q: 'Is a Europass resume format the same as the European CV format?', a: 'Yes. Resume is the American word and CV is the European one, but the layout is the same idea. The European curriculum vitae format, the EU CV format and a curriculum vitae in format Europass all mean sections in a fixed order with languages on the A1 to C2 scale.' },
  { q: 'Does Europass offer a cover letter, and do I need one?', a: 'The site lists a Create Cover Letter tool, so a Europass cover letter is possible (home page, read 29 Nov 2026). You do not have to use it. Write the letter in the format the employer asks for.' },
  { q: 'Can I make an EU CV online for free?', a: 'The Europass home page invites visitors to create a free profile (read 29 Nov 2026), and our own builder is free to start too. Either way you can make an EU CV online in minutes. The EU’s editor gives a PDF; ours has a small footer mark unless you use Pro.' },
];

// ---------- Hub: /templates/category/europass-cv ----------
export const HUB_INTRO =
  'These are editable Europass-style CV templates (ইউরোপাস সিভি) in Word: a clear header with photo, a language table that uses the A1 to C2 scale, and room for digital and other skills. Pick a layout, then edit it in Word or build the same style free online. They are our own designs, not files from the EU.';

export const HUB_CHOOSE: string[] = [
  'One page suits a fresher or someone changing jobs. Two pages suit several years of experience.',
  'Blue is the classic look. Clean white prints well in black and white.',
  'Every template here has a photo space. Remove it if the advert does not want a photo.',
  'The Word file opens in Microsoft Word. You can also use Google Docs or LibreOffice Writer, but check the page breaks.',
];

export const HUB_FAQ: Faq[] = [
  { q: 'Are these the EU’s own Europass files?', a: 'No. They are Europass-style templates made by our CV team, with the same section order and language scale. We are not connected to Europass or the European Union.' },
  { q: 'How much is one template?', a: `One Word template costs ${EUROPASS_PRICES.single}. Pro passes start at ${EUROPASS_PRICES.proFrom} and give a discount on templates.` },
  { q: 'Can I build one online instead?', a: 'Yes. The free builder has a Europass-style layout. You fill in a form on your phone and download a PDF.' },
];

// ---------- Word page: /europass-cv-template-word ----------
export const WORD_ANSWER =
  'A Europass CV template for Word (ইউরোপাস সিভি) is an editable .docx file that follows the standard section order: personal details, profile, work, education, languages and skills. You type over the sample text, rate your languages from A1 to C2, and save as PDF. Ours are our own designs in that style, not EU files.';

export const WORD_BLOCKS: Block[] = [
  {
    id: 'get',
    h2: 'Europass CV template download: what you get in the Word file',
    ul: [
      'An editable .docx file with the sections in the usual order.',
      'A photo space, a header for contact details and a clear language table for the A1 to C2 scale.',
      'Placeholder text that you replace with your own. It holds no real person’s details.',
      'The same file works on a laptop in Microsoft Word. You export your own PDF when you are done.',
    ],
  },
  {
    id: 'who',
    h2: 'Who a Europass style CV suits',
    p: [
      'This layout works well when the reader wants to scan quickly: recruiters in Europe, universities and training programmes that ask for a standard CV, and employers who deal with many applicants from different countries. It also suits Bangladeshi graduates who want a cleaner alternative to the long local format, with the family details and ID numbers removed.',
      'If you are a fresher, use the one-page file and put education first. If you have several years of work, use the two-page file and put work experience first. In both cases, keep every line short and specific.',
    ],
  },
  {
    id: 'bn-word',
    h2: 'বাংলায় সংক্ষেপে: Word টেমপ্লেট কীভাবে ব্যবহার করবেন',
    p: [
      'এই ফাইল একটি সাধারণ Word (.docx) টেমপ্লেট। ইউরোপাসের নিয়মে সেকশনগুলো সাজানো আছে, তাই আপনাকে শুধু নমুনা লেখার জায়গায় নিজের সত্যি তথ্য বসাতে হবে। কাজের ধাপ:',
    ],
    ol: [
      'আগে ফাইলের একটি কপি রাখুন, নাম দিন যেমন Rahim_CV.docx। মূল ফাইল অক্ষত থাকবে।',
      'ব্যক্তিগত তথ্যে পাসপোর্টের নাম, +৮৮০ ফোন নম্বর, ইমেইল ও শহর লিখুন। বাবার নাম বা NID নম্বর লাগবে না।',
      'কাজের অভিজ্ঞতা ও শিক্ষা সবচেয়ে নতুনটি আগে রাখুন। প্রতিটি লাইন ছোট রাখুন, তাহলে পৃষ্ঠার ভাঙন ঠিক থাকবে।',
      'ভাষার টেবিলে বাংলা মাতৃভাষা হিসেবে আগে, তারপর ইংরেজি ও অন্য ভাষা। প্রতিটির স্তর A1 থেকে C2-এর মধ্যে সৎভাবে দিন।',
      'ছবি লাগলে ছবির ঘরে নিজের ছবি বসান, না লাগলে মুছে দিন। যে সেকশন লাগবে না তার শিরোনামসহ বাদ দিন।',
      'শেষে File > Save As দিয়ে PDF করে পাঠান। Word ফাইলটি পরের আবেদনের জন্য রেখে দিন।',
    ],
  },
  {
    id: 'official-vs-word',
    h2: 'Europass website editor or a Word file: which should you use?',
    p: [
      'Both are fine. The choice depends on what you need to do with the file afterwards. Facts about the website below were read on 29 November 2026 from its FAQ.',
    ],
    ul: [
      'The Europass editor saves a CV as a PDF (the FAQ says “currently”). It does not mention a Word download, and it says old Word or ODF files cannot be imported.',
      'A guest’s data is kept for 48 hours after the last visit; a registered user (EU Login) keeps a profile and a Library.',
      'An editable Europass CV in Word stays on your own computer. You can change a line, add a language row or rename the file for each employer, without an account.',
      'If the employer asks for a file made in the EU’s editor, make it there. If the advert only says “Europass-style” or “European CV”, a clean Word file in the same order is usually enough.',
      'A photo on the Europass website must be PNG or JPG and under 20 MB. In our Word files you can resize and crop the picture yourself.',
    ],
    source: { title: 'Europass: Frequently Asked Questions', url: 'https://europass.europa.eu/en/faq', checked: '29 November 2026' },
  },
  {
    id: 'names',
    h2: 'Model, format, template: many names for one layout',
    p: ['People search for this layout under different names. They do not need different files. Here is what each name means in plain words:'],
    table: {
      head: ['Name you may see', 'What it usually means'],
      rows: [
        ['EU CV format, European curriculum vitae format', 'The order of sections: personal details, profile, work, education, languages, skills.'],
        ['Europass CV sample, worked example', 'A filled CV that shows the order. See the full worked example on our Europass CV guide.'],
        ['Europass CV model, CV Europass model, Europass curriculum vitae model', 'The same layout. “Model” is a word used in several European languages for a template.'],
        ['Europass resume template, EU CV template Word', 'A Word file in that layout. Resume is the American word for CV.'],
        ['Editable Europass CV', 'A file you can change in Word, not a locked PDF.'],
      ],
    },
  },
  {
    id: 'fill',
    h2: 'What to write in each part of the file',
    ul: [
      'Header: your name, +880 phone number, email, city and country. Add a LinkedIn link only if the profile is up to date.',
      'Profile: two or three lines naming your job title, your strongest experience and the kind of role you want.',
      'Work experience: month and year, job title, employer, then three or four short lines that start with a verb and carry a number when you have one.',
      'Education: qualification, institution, country and the grading scale. Do not convert your grade.',
      'Languages: Bangla as mother tongue, then each other language rated for listening, reading, speaking and writing.',
      'Skills: only tools and abilities you can show or explain in an interview.',
    ],
  },
  {
    id: 'edit',
    h2: 'How to edit it without breaking the layout',
    ol: [
      'Save a copy first and name it with your name, for example Rahim_CV.docx.',
      'Replace the sample text line by line. Keep the same length of lines so the page breaks stay where they are.',
      'Use the language table for your levels. Add a row for each language, with mother tongue first.',
      'Delete sections you do not need rather than leaving empty headings.',
      'Change the photo by right-clicking the picture and choosing Change Picture, or delete it if the advert does not want one.',
      'Export to PDF from File, Save As, before you send. A PDF keeps fonts and spacing the same on every phone.',
    ],
  },
  {
    id: 'word-vs-pdf',
    h2: 'Word or PDF: which one to send?',
    p: [
      'Send a PDF unless the employer asks for Word. A PDF looks the same everywhere. Keep the Word file for your own edits, because you will update it for every new application. Some recruiters ask for Word so they can copy details into their system, and in that case send exactly what they ask for.',
    ],
  },
  {
    id: 'price',
    h2: 'Price and download',
    p: [
      `One Word template costs ${EUROPASS_PRICES.single}. You pay by bKash, Nagad or Rocket and download at once. ${EUROPASS_PRICES.proYearFree ? `A 1-year Pro pass (${EUROPASS_PRICES.proYear}) includes all templates, and shorter Pro passes (from ${EUROPASS_PRICES.proFrom}) take half off, so a template costs about ${EUROPASS_PRICES.proShortTemplate}.` : `Pro passes start at ${EUROPASS_PRICES.proFrom} and give a discount on templates.`} Pro also adds Word export in the online builder and removes the footer mark from PDFs.`,
      'Prefer not to pay? The online builder makes a PDF in the same order free, with a small footer mark and no sign-up.',
    ],
  },
  {
    id: 'compat',
    h2: 'Compatibility',
    p: [
      'The template is a standard .docx file made for Microsoft Word. Google Docs and LibreOffice Writer can open it, but fonts and spacing may shift a little, so look at every page before you export. A phone Word app can open it, though editing is easier on a computer.',
    ],
  },
  {
    id: 'print',
    h2: 'Fonts, photo and printing',
    p: [
      'Keep the fonts that come with the template. If your computer does not have one, Word swaps in another font and the spacing can change, so look at the preview after you open the file. For the photo, use a recent head-and-shoulders picture with a plain background, cropped to the size of the frame. Printing in black and white works well on the clean white layout.',
    ],
  },
  {
    id: 'check',
    h2: 'Check before you send',
    ul: [
      'Names, dates and phone number are right.',
      'Every language has a level, and your test scores are next to them.',
      'No father’s name, NID number or religion unless the advert asks for it.',
      'The file name is clear and the PDF opens on your phone.',
    ],
    p: ['Run the PDF through the free CV checker for a quick review.'],
  },
];

export const WORD_FAQ: Faq[] = [
  { q: 'Is this the EU’s Europass template?', a: 'No. It is a Europass-style template made by our CV team. It follows the same section order and language scale, but it is not made by or connected to Europass or the European Union.' },
  { q: 'Can I edit it on my phone?', a: 'You can open and change text in a phone Word app, but a computer is easier. If you only have a phone, use the online builder instead.' },
  { q: 'Does it include a photo?', a: 'The templates have a photo space. Remove it if the job advert does not want a photo.' },
  { q: 'Do I need to pay to try it?', a: 'You can preview every template here free. The online builder makes a PDF free. A Word download costs one template price or comes with a Pro pass, as shown above.' },
  { q: 'How many languages can I add?', a: 'Add as many as you really use. Copy a row in the language table for each one, mother tongue first.' },
  { q: 'Is a curriculum vitae Europass template Word file the same as a Europass resume template?', a: 'Yes. Resume and curriculum vitae are two words for the same document, and both names point to a Word file in that section order.' },
  { q: 'Is a “cv europass model” a different file from a “curriculum vitae Europass model”?', a: 'No. A europass curriculum vitae model, a curriculum vitae model europass and a cv euro pass model are different ways to name the same layout, so the file you need is the same editable Word template.' },
  { q: 'Can I get a euro pass cv template or a european pass cv template in Word?', a: 'Yes, these are spelling variants of the same name. The templates on this page are the files you want, and each page shows a preview before you pay.' },
  { q: 'Is there a European CV template Word file, and can I use it as an EU CV template?', a: 'Our files are the usual answer. They are not made by the EU, but they follow the same order, so employers who expect a European layout can read them easily. Searches for an eu cv template word file lead to the same templates.' },
  { q: 'Which file should I send, and where can I see a Europass CV format example?', a: 'Send a PDF unless the employer asks for Word. The previews above show the layout, and the Europass CV guide has a full example with invented data.' },
  { q: 'Where can I get a Europass CV format download, and is it free?', a: 'A euro pass cv format file or a Europass CV format download both mean an editable file in the standard section order. You can preview every template above for free; a Word file costs one template price, and the online builder makes a PDF free.' },
  { q: 'Is there a Europass CV English template or a Europass curriculum vitae template?', a: 'Yes. The templates are in English, because the EU site does not offer Bangla in its tools. Write the content in English, or in the language of the country you apply to.' },
  { q: 'Can I use a Europass CV online instead of Word?', a: 'Yes. The EU site has an online editor, and our builder makes a PDF free. Choose Word when you want to edit the file yourself later.' },
];

/** Extra internal links under each body. Targets are checked by the tests. */
export interface PageLink { href: string; text: string }
export const PILLAR_EXTRA_LINKS: PageLink[] = [
  { href: '/cv-format-bd', text: 'CV format guide for Bangladesh' },
  { href: '/cover-letter', text: 'Cover letter (Bangla and English formats)' },
  { href: '/tools/passport-size-photo-maker', text: 'Passport size photo maker' },
];
export const WORD_EXTRA_LINKS: PageLink[] = [
  { href: '/cv-format-bd', text: 'CV format guide for Bangladesh' },
  { href: '/cover-letter', text: 'Cover letter (Bangla and English formats)' },
  { href: '/europass-cv#worked-example', text: 'Full Europass CV worked example' },
];

// ---------- Choice cards, helper quiz and layout helpers (shared by the app and the prerender) ----------

const CV_WRITING_FROM = Math.min(...PRODUCTS.filter((p) => p.kind === 'service' && p.id.startsWith('cv-') && p.id !== 'cv-review').map((p) => p.price));
export const EUROPASS_EXPERT_PATH = '/services';
export const EUROPASS_WHATSAPP_HREF = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Hello HereWeGrow, I need help writing my CV.')}`;

/** The three things a visitor can do. `wordHref` differs by page: the Word page scrolls to its own template list. */
export function europassChoices(wordHref: string): Choice[] {
  return [
    { id: 'build', title: 'Build it free now', bn: 'এখনই ফ্রিতে বানান', micro: 'Free, no sign-up, PDF is free. About 10 minutes on your phone.', cta: 'Build free', href: EUROPASS_BUILDER_HREF },
    { id: 'word', title: 'Get an editable Word template', bn: 'এডিট করা যায় এমন Word টেমপ্লেট', micro: `Preview first. One template is ${EUROPASS_PRICES.single}, or use a Pro pass.`, cta: 'See Word templates', href: wordHref },
    { id: 'expert', title: 'Want an expert to write it for you?', bn: 'বিশেষজ্ঞ দিয়ে লিখিয়ে নিতে চান?', micro: `Our CV team writes it. CV writing from ${bdt(CV_WRITING_FROM)}, fixed price.`, cta: 'See CV writing service', href: EUROPASS_EXPERT_PATH },
  ];
}

export const CHOICES_HEADING = { en: 'What do you want to do?', bn: 'আপনি কী করতে চান?' };

export interface QuizOption { id: string; label: string }
export interface QuizQuestion { id: 'where' | 'own' | 'asked'; q: string; bn: string; options: QuizOption[] }
export const QUIZ_HEADING = { en: 'Do I need a Europass CV?', bn: 'আমার কি ইউরোপাস সিভি লাগবে?' };
export const QUIZ_INTRO = 'Answer three quick questions. No sign-up, nothing is sent anywhere.';
export const QUIZ: QuizQuestion[] = [
  { id: 'where', q: 'Where is the job, internship or course?', bn: 'চাকরি, ইন্টার্নশিপ বা কোর্স কোথায়?', options: [{ id: 'europe', label: 'In Europe' }, { id: 'other', label: 'In another country' }, { id: 'bd', label: 'In Bangladesh' }] },
  { id: 'own', q: 'Does the employer or programme give its own CV form or template?', bn: 'নিয়োগকর্তা বা প্রোগ্রাম কি নিজস্ব সিভি ফর্ম বা টেমপ্লেট দিয়েছে?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }, { id: 'unsure', label: 'Not sure' }] },
  { id: 'asked', q: 'Does the advert ask for a “Europass CV” or a “European CV”?', bn: 'বিজ্ঞপ্তিতে কি “Europass CV” চাওয়া হয়েছে?', options: [{ id: 'yes', label: 'Yes' }, { id: 'no', label: 'No' }, { id: 'unsure', label: 'Not sure' }] },
];

export type QuizAnswers = Partial<Record<QuizQuestion['id'], string>>;
export interface QuizResult {
  id: 'europass' | 'theirs' | 'local';
  title: string;
  bn: string;
  body: string;
  actions: { label: string; href: string; primary?: boolean }[];
}
export const QUIZ_RESULTS: Record<QuizResult['id'], QuizResult> = {
  europass: {
    id: 'europass', title: 'Use a Europass-style CV', bn: 'ইউরোপাস স্টাইল সিভি ব্যবহার করুন',
    body: 'It is a good fit: a familiar order, languages rated A1 to C2. It does not decide the result, it only makes your CV easy to read. If the advert needs the file from the EU’s own editor, make it at europass.europa.eu.',
    actions: [{ label: 'Build free now', href: EUROPASS_BUILDER_HREF, primary: true }, { label: 'Word template', href: EUROPASS_WORD_PATH }],
  },
  theirs: {
    id: 'theirs', title: 'Follow the programme’s own format', bn: 'প্রোগ্রামের নিজস্ব ফরম্যাট অনুসরণ করুন',
    body: 'When an employer or programme gives its own form, use theirs, even if it looks plain. Our builder can still help you prepare clean wording for each section first.',
    actions: [{ label: 'Check my CV text free', href: '/tools/cv-checker', primary: true }, { label: 'Ask for CV writing help', href: EUROPASS_EXPERT_PATH }],
  },
  local: {
    id: 'local', title: 'Use a normal Bangladeshi-style CV', bn: 'সাধারণ বাংলাদেশি স্টাইলের সিভি ব্যবহার করুন',
    body: 'Local employers and other countries often use their own style, and the advert decides. Keep it short, specific and honest. A Europass-style CV is not needed here.',
    actions: [{ label: 'Build a CV free', href: '/builder', primary: true }, { label: 'Check my CV free', href: '/tools/cv-checker' }],
  },
};

/** The decision rule. The advert and the programme come first; Europe is the default for Europass-style. */
export function quizResult(a: QuizAnswers): QuizResult | null {
  if (!a.where || !a.own || !a.asked) return null;
  if (a.own === 'yes') return QUIZ_RESULTS.theirs;
  if (a.asked === 'yes') return QUIZ_RESULTS.europass;
  if (a.where === 'bd') return QUIZ_RESULTS.local;
  if (a.where === 'europe') return QUIZ_RESULTS.europass;
  return QUIZ_RESULTS.local;
}

/** Long reference parts shown as accordions (content stays in the HTML). */
export const PILLAR_FOLDED: readonly string[] = ['sections', 'cefr', 'vs-bd', 'bangladesh'];
export const WORD_FOLDED: readonly string[] = ['fill', 'edit', 'compat', 'print', 'check'];

export const HOW_HEADING = { en: 'How it works', bn: 'কীভাবে কাজ করে' };
export const HOW_LABELS = ['Fill the form', 'Check the preview', 'Download'] as const;

// ---------- JSON-LD / HTML helpers shared by scripts/seo.ts ----------
/** Visible words on each page body (without navigation and footer), used by the tests to keep within the planned lengths. */
export function pillarWords(): number {
  return wordCount([PILLAR_ANSWER, ...PILLAR_INTRO, ...PILLAR_BLOCKS.map(blockText), ...PILLAR_FAQ.map((f) => `${f.q} ${f.a}`)].join(' '));
}
export function wordPageWords(): number {
  return wordCount([WORD_ANSWER, ...WORD_BLOCKS.map(blockText), ...WORD_FAQ.map((f) => `${f.q} ${f.a}`)].join(' '));
}

/** Page text used by the tests for banned-phrase checks. */
export function allEuropassText(): string {
  return [
    ...Object.values(EUROPASS_SEO).flatMap((s) => [s.title, s.description, s.h1]),
    PILLAR_ANSWER, ...PILLAR_INTRO, ...PILLAR_BLOCKS.map(blockText), ...PILLAR_FAQ.map((f) => `${f.q} ${f.a}`),
    QUIZ_INTRO, ...QUIZ.flatMap((q) => [q.q, ...q.options.map((o) => o.label)]), ...Object.values(QUIZ_RESULTS).map((r) => `${r.title} ${r.body}`),
    ...europassChoices('#').map((c) => `${c.title} ${c.micro}`),
    HUB_INTRO, ...HUB_CHOOSE, ...HUB_FAQ.map((f) => `${f.q} ${f.a}`),
    WORD_ANSWER, ...WORD_BLOCKS.map(blockText), ...WORD_FAQ.map((f) => `${f.q} ${f.a}`),
  ].join('\n');
}

/** Internal links on each page (targets must exist: checked by the tests). */
export const EUROPASS_LINKS = {
  pillar: [EUROPASS_WORD_PATH, EUROPASS_HUB_PATH, EUROPASS_BUILDER_HREF, '/tools/cv-checker', '/templates', '/pro', '/services', '/cv-format-bd', '/cover-letter', '/tools/passport-size-photo-maker'],
  hub: [EUROPASS_PILLAR_PATH, EUROPASS_WORD_PATH, EUROPASS_BUILDER_HREF, '/templates', '/pro', '/tools/cv-checker'],
  word: [EUROPASS_PILLAR_PATH, EUROPASS_HUB_PATH, EUROPASS_BUILDER_HREF, '/templates', '/pro', '/tools/cv-checker', '/cv-format-bd', '/cover-letter'],
} as const;
