// /cv-format-bd: the pillar page for "CV format" searches in Bangladesh. General, practical advice (no invented rules).
// Used by the build (shared/cvFormatHtml.ts) and the React page (src/pages/CvFormatPage.tsx).
import { EUROPASS_AUTHOR } from './europassPages';
import { SINGLE_TEMPLATE_PRICE, findTemplate, type Template } from './templates';
import type { Block, Faq, Source } from './seoPage';
import { FREE_LABEL, FREE_TEMPLATE_IDS, isFreeTemplate } from './freeTemplates';

export const CV_FORMAT_PATH = '/cv-format-bd';
/** Day this page's content last changed. Bump by hand when the copy is edited. */
export const CV_FORMAT_UPDATED = '2026-11-29';
/** Day the outside sources below (ATS vendors, Microsoft) were opened and read. */
export const CV_FORMAT_CHECKED = '2026-11-29';
export const CV_FORMAT_AUTHOR = EUROPASS_AUTHOR;

const bn = (n: number | string): string => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const P = bn(SINGLE_TEMPLATE_PRICE);
const FREE_COUNT = bn(FREE_TEMPLATE_IDS.length);

export const CV_FORMAT_SEO = {
  title: 'CV Format Bangladesh: সিভি ফরম্যাট ও লেখার নিয়ম | HWG',
  description: `বাংলাদেশি CV ফরম্যাট (Word): ${FREE_COUNT}টি DOCX ফাইল ফ্রি ডাউনলোড করুন। সাথে সেকশনের ক্রম, নমুনা সিভি ও চেকলিস্ট।`,
  h1: 'CV Format (সিভি ফরম্যাট): বাংলাদেশে চাকরির সিভি লেখার নিয়ম',
} as const;

export const CV_FORMAT_ANSWER =
  'CV format বা curriculum vitae format মানে সিভির সেকশনগুলো কোন ক্রমে ও কী লেআউটে সাজানো হবে। বাংলাদেশে চাকরির আবেদনে সাধারণত নিরাপদ ফরম্যাট হলো: নাম ও যোগাযোগ, সংক্ষিপ্ত সারাংশ, অভিজ্ঞতা, শিক্ষা, দক্ষতা ও প্রশিক্ষণ। এক বা দুই পৃষ্ঠায়, সাদামাটা ফন্টে ও পরিষ্কার হেডিংসহ।';

/** Part of a sentence: plain text, a link or a file name. */
export type Piece = string | { href: string; text: string } | { code: string };

/** The free Word download section, shown right after the intro answer. */
export const CV_FORMAT_FREE = {
  id: 'free-word',
  h2: 'Bangladeshi CV Format Word File: ফ্রি ডাউনলোড (DOCX)',
  intro: `নিচের ${FREE_COUNT}টি CV ফরম্যাট Word (DOCX) ফাইলে ফ্রি ডাউনলোড করতে পারবেন। পেমেন্ট বা লগইন লাগবে না। আপনার অভিজ্ঞতা ও পদের সঙ্গে মেলে এমন ফাইল বেছে নিন, নমুনা তথ্য বদলে নিজের সঠিক তথ্য লিখুন, তারপর যাচাই করে চাকরির বিজ্ঞপ্তিতে চাওয়া ফরম্যাটে জমা দিন।`,
  pickHeading: 'কোন ফাইলটি আপনার জন্য?',
  table: {
    head: ['আপনার অবস্থা', 'ফরম্যাট', 'পৃষ্ঠা', 'যে অংশে বেশি মন দেবেন'],
    rows: [
      ['ফ্রেশার বা অল্প অভিজ্ঞতা', 'মিনিমাল এক পৃষ্ঠার সিভি', '১', 'শিক্ষা, ইন্টার্নশিপ, প্রজেক্ট, দক্ষতা'],
      ['কয়েক বছরের কাজের অভিজ্ঞতা', 'ক্লাসিক প্রফেশনাল সিভি', '২', 'দায়িত্ব, কাজের ফল, সাম্প্রতিক অভিজ্ঞতা'],
      ['ব্যাংক চাকরির আবেদন', 'ব্যাংক জব সিভি (বাংলাদেশি ফরম্যাট)', '২', 'শিক্ষাগত ফল, প্রশিক্ষণ, কম্পিউটার দক্ষতা'],
    ],
  },
  cards: [
    { id: 'ats-minimalist-single-page', title: 'ফ্রেশারের CV ফরম্যাট', alt: 'ফ্রেশারের এক পৃষ্ঠার CV format, Word ফাইলের প্রিভিউ' },
    { id: 'ats-classic-professional-2page', title: 'অভিজ্ঞদের প্রফেশনাল CV ফরম্যাট', alt: 'অভিজ্ঞদের দুই পৃষ্ঠার প্রফেশনাল CV format প্রিভিউ' },
    { id: 'ats-banking-standard-bd', title: 'ব্যাংক চাকরির CV ফরম্যাট', alt: 'ব্যাংক চাকরির CV format Bangladesh, Word ফাইল প্রিভিউ' },
  ],
  templateLinkText: 'প্রিভিউ ও বিস্তারিত',
  cautionLead: 'ব্যাংকে আবেদনের আগে:',
  caution: 'অনেক সরকারি ও ব্যাংকের আবেদনে অনলাইন ফর্ম, নির্দিষ্ট মাপের ছবি ও স্বাক্ষর চাওয়া হয়। বিজ্ঞপ্তিতে যে নিয়ম আছে, সেটাই মানুন।',
  editHeading: 'লেআউট ঠিক রেখে Word CV কীভাবে এডিট করবেন?',
  steps: [
    { lead: 'আগে একটি কপি রাখুন।', text: 'মূল ফাইল অক্ষত থাকলে ভুল হলে আবার শুরু করতে পারবেন।' },
    { lead: 'নমুনা লেখা এক লাইন করে বদলান।', text: 'পুরো পাতা মুছে নতুন করে পেস্ট করবেন না।' },
    { lead: 'অন্য জায়গা থেকে কপি করলে শুধু লেখা আনুন।', text: 'কম্পিউটারের Word-এ "Keep Text Only" বেছে নিন, যাতে বাইরের ফন্ট ও স্টাইল না ঢোকে।' },
    { lead: 'যা আপনার নেই, তা মুছে দিন।', text: 'খালি শিরোনাম বা নমুনার দক্ষতা, প্রশিক্ষণ ও রেফারেন্স রেখে দেবেন না।' },
    { lead: 'পৃষ্ঠা বেড়ে গেলে আগে লেখা ছাঁটুন।', text: 'ফন্ট খুব ছোট করার চেয়ে পুরনো ও অপ্রাসঙ্গিক তথ্য বাদ দেওয়া ভালো।' },
    { lead: 'PDF বানিয়ে প্রতিটি পৃষ্ঠা দেখুন।', text: 'Windows-এর Word-এ File → Save As (বা Save a Copy) → ফাইলের ধরন PDF → Save।' },
  ],
  mobileHeading: 'মোবাইলে এডিট করা যাবে?',
  mobile: [
    'যাবে, Word অ্যাপে DOCX ফাইল খুলে লেখা বদলাতে পারবেন। তবে ফোন বা অন্য অ্যাপে ফন্ট, লাইন ও পৃষ্ঠা আলাদা দেখাতে পারে। জমা দেওয়ার আগে PDF খুলে মিলিয়ে নিন। লেআউট বেশি নড়ে গেলে কম্পিউটারে ঠিক করুন, অথবা ',
    { href: '/builder', text: 'ফ্রি CV Builder' },
    ' ব্যবহার করে দেখুন।',
  ] as Piece[],
  changeHeading: 'ডাউনলোডের পর যে ৫টি জিনিস অবশ্যই বদলাবেন',
  change: [
    ['নমুনার নাম, ফোন ও ইমেইল'],
    ['Career summary বা objective: যে পদে আবেদন করছেন, সেই অনুযায়ী'],
    ['নমুনার প্রতিষ্ঠান, তারিখ ও ফল'],
    ['দক্ষতা: শুধু যা সত্যিই পারেন'],
    ['ফাইলের নাম, যেমন ', { code: 'Your_Name_Position.pdf' }],
  ] as Piece[][],
  help: [
    'লেখার অংশে সাহায্য লাগলে পড়ুন ',
    { href: '/blog/cv-lekhar-niyom', text: 'সিভি লেখার নিয়ম' },
    '। অন্য ডিজাইন চাইলে ',
    { href: '/templates', text: 'আরও CV টেমপ্লেট দেখুন' },
    '।',
  ] as Piece[],
};

export const CV_FORMAT_BLOCKS: Block[] = [
  {
    id: 'what-is-cv',
    h2: 'CV, resume ও biodata: তফাত কী',
    p: [
      'CV (curriculum vitae) হলো আপনার শিক্ষা, অভিজ্ঞতা ও দক্ষতার সংক্ষিপ্ত লিখিত বিবরণ। বাংলাদেশে চাকরির আবেদনে CV, resume ও biodata প্রায় একই অর্থে ব্যবহার হয়।',
      'তফাত মূলত গুরুত্বে। biodata-তে সাধারণত ব্যক্তিগত তথ্য (যেমন পিতার নাম, জন্মতারিখ) বেশি থাকে, আর CV-তে অভিজ্ঞতা ও দক্ষতা বেশি গুরুত্ব পায়। বিজ্ঞপ্তিতে কোনটি চাওয়া হয়েছে, আগে দেখে নিন।',
    ],
  },
  {
    id: 'section-order',
    h2: 'CV-তে কোন সেকশন কোন ক্রমে রাখবেন',
    p: ['সিভি তৈরির ফরমেট হিসেবে নিচের ক্রমটি বেশিরভাগ চাকরির জন্য কাজ করে। যে অংশ আপনার সবচেয়ে শক্তিশালী, সেটি ওপরের দিকে রাখুন।'],
    ol: [
      'নাম, ফোন নম্বর, ইমেইল ও শহর। ইমেইল যেন পেশাদার হয়, যেমন নামের ওপর ভিত্তি করা।',
      'সংক্ষিপ্ত সারাংশ বা ক্যারিয়ার অবজেক্টিভ: দুই-তিন লাইনে আপনি কে ও কী পারেন।',
      'কাজের অভিজ্ঞতা: সাম্প্রতিক চাকরি আগে, প্রতিটিতে পদ, প্রতিষ্ঠান, সময়কাল ও মূল কাজ।',
      'শিক্ষাগত যোগ্যতা: সর্বোচ্চ ডিগ্রি আগে, সঙ্গে প্রতিষ্ঠান, সাল ও ফলাফল।',
      'দক্ষতা: টুল, সফটওয়্যার, ভাষা ও পেশাগত দক্ষতা আলাদা করে।',
      'প্রশিক্ষণ ও সার্টিফিকেট, যদি থাকে।',
      'রেফারেন্স: বিজ্ঞপ্তিতে চাইলে দিন, নইলে বাদ দিতে পারেন।',
    ],
  },
  {
    id: 'sample',
    h2: 'সিভির নমুনা কাঠামো: কোন সেকশনে কী লিখবেন',
    p: ['নিচের টেবিলটি একটি সাধারণ কাঠামো। ডান কলামের লেখাগুলো শুধু উদাহরণ, নিজের তথ্য দিয়ে বদলে নিন।'],
    table: {
      head: ['সেকশন', 'কী লিখবেন', 'উদাহরণ'],
      rows: [
        ['যোগাযোগ', 'নাম, ফোন, ইমেইল, শহর', 'আপনার নাম | ০১XXXXXXXXX | নাম@ইমেইল | ঢাকা'],
        ['সারাংশ', '২-৩ লাইনে আপনার পরিচয় ও শক্তি', 'গ্রাহকসেবায় দুই বছরের অভিজ্ঞতাসম্পন্ন, দ্রুত সমস্যা সমাধানে দক্ষ।'],
        ['অভিজ্ঞতা', 'পদ, প্রতিষ্ঠান, সময়, মূল কাজ ও অর্জন', 'গ্রাহক প্রতিনিধি, ক প্রতিষ্ঠান, ২০২৩–২০২৫। প্রতিদিন গড়ে নির্দিষ্ট সংখ্যক গ্রাহকের অভিযোগ নিষ্পত্তি।'],
        ['শিক্ষা', 'ডিগ্রি, প্রতিষ্ঠান, সাল, ফলাফল', 'বিবিএ, খ বিশ্ববিদ্যালয়, ২০২২, সিজিপিএ ৩.৪০'],
        ['দক্ষতা', 'টুল, সফটওয়্যার, ভাষা', 'এমএস ওয়ার্ড, এক্সেল, বাংলা ও ইংরেজি'],
      ],
    },
  },
  {
    id: 'summary-examples',
    h2: 'সারাংশের উদাহরণ: ফ্রেশার ও অভিজ্ঞ',
    p: ['নিচের দুটি বাক্য শুধু ধরন বোঝানোর উদাহরণ। এগুলো হুবহু কপি না করে নিজের তথ্য দিয়ে লিখুন।'],
    ul: [
      'ফ্রেশার: নতুন গ্র্যাজুয়েট, হিসাববিজ্ঞানে পড়াশোনা শেষ করেছি। এক্সেলে দক্ষ এবং একটি ইন্টার্নশিপের অভিজ্ঞতা আছে। প্রথম চাকরিতে শেখা ও অবদান রাখতে আগ্রহী।',
      'অভিজ্ঞ: পাঁচ বছরের বিক্রয় অভিজ্ঞতাসম্পন্ন, নতুন গ্রাহক খুঁজে আনা ও দীর্ঘমেয়াদি সম্পর্ক তৈরিতে দক্ষ।',
    ],
  },
  {
    id: 'by-role',
    h2: 'পেশা অনুযায়ী কীসে জোর দেবেন',
    ul: [
      'ব্যাংক ও ফাইন্যান্স: শিক্ষা, সার্টিফিকেশন ও সংখ্যায় লেখা অর্জন।',
      'শিক্ষকতা: পড়ানোর বিষয় ও শ্রেণি, শিক্ষাগত যোগ্যতা ও প্রশিক্ষণ।',
      'নার্স ও মেডিকেল: ডিগ্রি, প্রশিক্ষণ, কোন বিভাগে কাজ করেছেন ও কত সময়।',
      'ইঞ্জিনিয়ারিং ও আইটি: টুল, প্রযুক্তি ও প্রজেক্টে আপনার নিজের ভূমিকা।',
      'সেলস ও মার্কেটিং: টার্গেট, ফলাফল ও যোগাযোগ দক্ষতা।',
      'বিদেশে চাকরি: ভাষা দক্ষতা, কাজের সময়কাল ও প্রশিক্ষণ পরিষ্কার করে।',
    ],
  },
  {
    id: 'fresher-vs-experienced',
    h2: 'ফ্রেশার ও অভিজ্ঞের ফরম্যাট কীভাবে আলাদা',
    table: {
      head: ['বিষয়', 'ফ্রেশার', 'অভিজ্ঞ'],
      rows: [
        ['সবচেয়ে আগে কী', 'শিক্ষা, প্রজেক্ট ও ইন্টার্নশিপ', 'সাম্প্রতিক চাকরির অভিজ্ঞতা'],
        ['দৈর্ঘ্য', 'সাধারণত এক পৃষ্ঠা', 'এক বা দুই পৃষ্ঠা'],
        ['সারাংশ', 'লক্ষ্য ও শক্তির দিক', 'অর্জন ও দায়িত্বের সারকথা'],
        ['দক্ষতা', 'পড়াশোনা ও কোর্স থেকে পাওয়া', 'কাজের উদাহরণসহ'],
      ],
    },
  },
  {
    id: 'layout',
    h2: 'Professional CV format: ফন্ট, মার্জিন ও ছবি',
    p: ['পেশাদার দেখাতে দামি ডিজাইন লাগে না। লেখা সহজে পড়া যায় আর সবকিছু একই নিয়মে সাজানো, এটুকুই সিভিকে গোছানো দেখায়। নিচের বিষয়গুলো মিলিয়ে নিন।'],
    ul: [
      'পরিষ্কার ফন্ট বেছে নিন, যেমন Arial, Calibri বা Times New Roman। সাধারণত ১০ থেকে ১২ সাইজ ঠিক থাকে।',
      'হেডিংগুলো একই স্টাইলে রাখুন, যাতে চোখ বুলিয়েই সেকশন চেনা যায়।',
      'চারপাশে যথেষ্ট ফাঁকা জায়গা রাখুন। ঠাসাঠাসি সিভি পড়া কঠিন।',
      'ছবির বিষয়ে বিজ্ঞপ্তি অনুসরণ করুন। ছবি চাইলে পরিষ্কার, পেশাদার ছবি দিন; না চাইলে না দেওয়াই ভালো।',
      'পুরো সিভিতে একই তারিখ-ফরম্যাট ও একই বুলেট স্টাইল ব্যবহার করুন।',
    ],
  },
  {
    id: 'design',
    h2: 'CV design: কেমন ডিজাইন বেছে নেবেন',
    p: [
      'ভালো ডিজাইন মানে রং বা ছবির সাজসজ্জা নয়, বরং পাঠকের চোখ দ্রুত নাম, পদ ও অভিজ্ঞতায় পৌঁছানো। দুই ধরনের ডিজাইন সাধারণত কাজে লাগে: সাদামাটা এক-কলামের ডিজাইন এবং রং ও সাইডবারওয়ালা ডিজাইনড লেআউট।',
      'অনলাইন পোর্টালে আপলোড করতে হলে সাদামাটা, এক-কলামের ডিজাইন নিরাপদ (ওপরের ATS অংশ দেখুন)। ইমেইলে বা সরাসরি যেখানে মানুষ সিভি পড়বেন, সেখানে পরিষ্কার ডিজাইনড লেআউটও চলে, তবে লেখা পড়া কঠিন হয়ে গেলে ডিজাইন বাদ দিন।',
      'নিচে আমাদের বাস্তব Word টেমপ্লেটের প্রিভিউ আছে। ছবিতে ক্লিক করলে টেমপ্লেটের পাতায় যাবেন। ডিজাইন বাছাইয়ের আগে বিল্ডারে ফ্রি ডিজাইনে নিজের তথ্য বসিয়ে দেখে নিতে পারেন।',
    ],
  },
  {
    id: 'ats',
    h2: 'ATS-ফ্রেন্ডলি ফরম্যাট কেন দরকার',
    p: [
      'অনেক নিয়োগ-পোর্টাল জমা পড়া সিভি ধরে রাখতে ATS (Applicant Tracking System) ব্যবহার করে। এই সফটওয়্যার সিভির লেখা পড়ে তথ্য আলাদা করে সাজায়, যাতে নিয়োগকারী প্রার্থী বাছাই করতে বা খুঁজে নিতে পারেন (SmartRecruiters-এর ব্যাখ্যা)। সব প্রতিষ্ঠান ATS ব্যবহার করে না, আর কোন বাংলাদেশি নিয়োগকর্তা কোন সফটওয়্যার ব্যবহার করেন, তার কোনো যাচাইকৃত তালিকা আমাদের কাছে নেই।',
      'Jobscan-এর লেখা (২৪ সেপ্টেম্বর ২০২৬) অনুযায়ী বেশিরভাগ ATS বহু-কলামের লেআউট ও জটিল নেস্টেড টেবিল পড়তে পারে না, যদিও কিছু আধুনিক ATS সাধারণ এক-সারির টেবিল সামলাতে পারে। SmartRecruiters-এর পার্সিং পাতায় টেবিল ও কলাম, হেডার ও ফুটার, এবং WordArt এড়াতে বলা হয়েছে (পাতায় তারিখ নেই; আমরা ২৯ নভেম্বর ২০২৬ পড়েছি)। Greenhouse-এর সহায়তা পাতা (১৯ আগস্ট ২০২৬-এ হালনাগাদ) বলে, তথ্য কম থাকলে, ফাইলের ধরন অপরিচিত হলে বা অচেনা অক্ষর থাকলে সিভি ঠিকমতো ইমপোর্ট না-ও হতে পারে।',
      'এই সূত্রগুলো বিদেশি সফটওয়্যার ও কর্মসংস্থান-সাইটের। এগুলো কোনো নির্দিষ্ট বাংলাদেশি নিয়োগকর্তার আচরণ প্রমাণ করে না, তবে অনলাইন পোর্টালে আপলোডের আগে এই সতর্কতা মেনে চলা নিরাপদ।',
      'তাই পোর্টালে আপলোড করলে সাদামাটা এক-কলাম লেআউট, স্পষ্ট হেডিং ও সাধারণ ফন্ট বেছে নিন। বিজ্ঞপ্তির দক্ষতার শব্দগুলো আপনার সিভিতে স্বাভাবিকভাবে ব্যবহার করুন।',
    ],
    source: { title: 'Jobscan: Can ATS read tables and columns? (Kelsey Purcell, 24 Sep 2026)', url: 'https://www.jobscan.co/blog/resume-tables-columns-ats/', checked: CV_FORMAT_CHECKED },
  },
  {
    id: 'word-or-pdf',
    h2: 'Word না PDF: কোনটি পাঠাবেন',
    ul: [
      'বিজ্ঞপ্তিতে যে ফরম্যাট চাওয়া হয়েছে, সেটিই পাঠান।',
      'কিছু না বলা থাকলে PDF নিরাপদ, কারণ ফোনে বা অন্য কম্পিউটারে খুললেও লেআউট বদলায় না।',
      'সিভি লেখা ও বদলানোর জন্য Word সবচেয়ে সুবিধাজনক। Word-এ লিখে PDF হিসেবে সেভ করে পাঠানো ভালো অভ্যাস।',
    ],
  },
  {
    id: 'pdf',
    h2: 'Curriculum vitae PDF: কীভাবে বানাবেন ও যাচাই করবেন',
    p: [
      'Word থেকে PDF বানানো সহজ। আগে ঠিক করুন কোন ফরম্যাট পাঠাতে হবে, কারণ পোর্টালভেদে পছন্দ আলাদা: SmartRecruiters সর্বোচ্চ পার্সিং-সুবিধার জন্য .docx পাঠাতে বলে, আর Greenhouse নেয় .doc, .docx, .pdf, .rtf ও .txt, অর্থাৎ PDF-ও চলে। তাই পোর্টাল বা বিজ্ঞপ্তিতে যে ফরম্যাট চাওয়া হয়েছে, সেটিই সবার আগে মানুন।',
      'আরেকটি সতর্কতা: SmartRecruiters স্পষ্ট বলেছে, PDF-কে ছবি হিসেবে স্ক্যান করবেন না। ছবি-বানানো PDF থেকে পোর্টাল লেখা পড়তে নাও পারে। PDF বানানোর ধাপ (Microsoft Word):',
    ],
    ol: [
      'Word-এ সিভি লিখে শেষ করুন।',
      'File > Save a Copy (বা Save As) বেছে নিন, তারপর Browse করে ফোল্ডার ঠিক করুন।',
      'ফাইলের ধরনের তালিকা থেকে PDF বেছে Save দিন।',
      'PDF খুলে সব পাতা দেখুন। লেখা মাউস দিয়ে সিলেক্ট করা যায় কি না পরীক্ষা করুন; না গেলে ফাইলটি আসলে ছবি।',
      'ফাইলের নাম রাখুন আপনার-নাম-পদ.pdf।',
    ],
    source: { title: 'Microsoft Support: Save or convert to PDF or XPS in Word (page updated 19 Nov 2026)', url: 'https://support.microsoft.com/en-us/office/save-or-convert-to-pdf-or-xps-in-word-d85416c5-7d77-4fd6-a216-6f4bf7c7c110', checked: CV_FORMAT_CHECKED },
  },
  {
    id: 'word',
    h2: 'Word সিভি: কোনটি ফ্রি, কোনটি পেইড',
    p: [
      'Word-এ সিভি রাখলে নিজে যখন-তখন বদলানো যায়। আমাদের এখানে বিকল্প তিনটি, সোজাসুজি।',
    ],
    ul: [
      `ফ্রি Word ফাইল: ${FREE_COUNT}টি রেডি CV ফরম্যাট (DOCX) ফ্রি, পেমেন্ট বা লগইন লাগে না। ডাউনলোড বোতাম এই পেজের ওপরের অংশে।`,
      'ফ্রি বিল্ডার: সিভি বিল্ডারে ফর্ম পূরণ করে ফ্রি ডিজাইনে PDF নামানো যায়। প্রিমিয়াম ডিজাইনের জন্য Pro লাগে। বিল্ডারে সাধারণ, পরিষ্কার লেআউটের Word ডাউনলোডও আছে, তবে তাতে প্রতিটি ডিজাইনের পুরো আর্টওয়ার্ক থাকে না।',
      `পেইড: অন্য রেডি Word template, প্রতিটি ৳${P}। bKash বা Nagad-এ পেমেন্টের পর .docx ডাউনলোড করে নিজের তথ্য বসান। এগুলো আলাদা ডিজাইনের পূর্ণ টেমপ্লেট।`,
    ],
  },
  {
    id: 'language',
    h2: 'বাংলা না ইংরেজি সিভি',
    p: [
      'বিজ্ঞপ্তি যে ভাষায় সিভি চায়, সেই ভাষায় লিখুন। কোনো ভাষা উল্লেখ না থাকলে যে ভাষায় আপনি সবচেয়ে স্পষ্ট ও ভুলহীন লিখতে পারেন, সেটি বেছে নিন। বানান ও ব্যাকরণের ভুল সিভির ছাপ নষ্ট করে।',
      'সিভি ফরমেট বাংলা খুঁজলেও সেকশনের ক্রম সাধারণত ইংরেজির মতোই থাকে। Bangla CV format আর English CV format-এর তফাত মূলত ভাষা, তারিখ ও সংখ্যা লেখার ধরনে।',
    ],
  },
  {
    id: 'mistakes',
    h2: 'সিভির সাধারণ ভুল',
    ul: [
      'বানান বা তারিখের ভুল।',
      'অপ্রয়োজনীয় তথ্য, যা পদের সঙ্গে সম্পর্কহীন।',
      'দায়িত্ব লিখেছেন কিন্তু অর্জন লেখেননি।',
      'সিভির এক অংশে এক স্টাইল, অন্য অংশে আরেক স্টাইল।',
      'অতিরিক্ত দীর্ঘ সিভি, যেখানে মূল তথ্য হারিয়ে যায়।',
      'ভুল বা অসম্পূর্ণ যোগাযোগের তথ্য।',
    ],
  },
  {
    id: 'checklist',
    h2: 'জমা দেওয়ার আগে চেকলিস্ট',
    ol: [
      'বিজ্ঞপ্তি আবার পড়ে দেখুন, কোন তথ্য ও ফরম্যাট চাওয়া হয়েছে।',
      'নাম, ফোন নম্বর ও ইমেইল ঠিক আছে কি না যাচাই করুন।',
      'বানান ও তারিখ একবার পড়ে মিলিয়ে নিন।',
      'সব হেডিং ও বুলেটের স্টাইল একই আছে কি না দেখুন।',
      'ফাইলের নাম পরিষ্কার রাখুন, যেমন আপনার-নাম-CV।',
      'পাঠানোর আগে PDF খুলে লেআউট ঠিক আছে কি না নিশ্চিত হোন।',
    ],
  },
  {
    id: 'where',
    h2: 'রেডি ফরম্যাট কোথায় পাবেন',
    p: [
      `নিজে ফর্ম পূরণ করে সিভি বানাতে চাইলে HereWeGrow-এর ফ্রি সিভি বিল্ডার ব্যবহার করতে পারেন (ফ্রি ডিজাইন আছে, কিছু ডিজাইন Pro-তে)। Word-এ এডিট করার মতো তৈরি ফরম্যাট চাইলে ওপরের ${FREE_COUNT}টি ফ্রি ডাউনলোড করতে পারেন। অন্য Word টেমপ্লেট প্রতিটি ৳${P}; সেগুলোতে bKash বা Nagad-এ পেমেন্টের পর .docx ফাইল ডাউনলোড করে নিজের তথ্য বসান।`,
    ],
  },
];

export const CV_FORMAT_FAQ_HEADING = 'সচরাচর প্রশ্ন';
export const CV_FORMAT_FAQ: Faq[] = [
  { q: 'CV format for job: সিভির সঠিক ফরম্যাট কোনটি?', a: 'একটিমাত্র সঠিক ফরম্যাট নেই। তবে standard CV format-এর ক্রম (যোগাযোগ, সারাংশ, অভিজ্ঞতা, শিক্ষা, দক্ষতা), পরিষ্কার হেডিং ও সাধারণ ফন্টে সাজানো simple CV format বেশিরভাগ চাকরির জন্য নিরাপদ।' },
  { q: 'সিভি কত পৃষ্ঠার হওয়া উচিত?', a: 'ফ্রেশারদের জন্য সাধারণত এক পৃষ্ঠা (1 page CV format) যথেষ্ট। অনেক বছরের অভিজ্ঞতা থাকলে দুই পৃষ্ঠা (2 page CV format) চলে। জরুরি তথ্য আগে রাখুন, যাতে প্রথম পৃষ্ঠাতেই বোঝা যায় আপনি কে।' },
  { q: 'সিভিতে কি ছবি দেব?', a: 'বিজ্ঞপ্তিতে যা চাওয়া হয়েছে, সেটি অনুসরণ করুন। ছবি চাইলে পরিষ্কার, পেশাদার ছবি দিন। কিছু না বলা থাকলে ছবি ছাড়া ফরম্যাটও গ্রহণযোগ্য।' },
  { q: 'সিভি কি, আর curriculum vitae CV বলতে কী বোঝায়?', a: 'সিভি মানে কি, সোজা কথায়: curriculum vitae-র সংক্ষিপ্ত রূপ, অর্থাৎ আপনার শিক্ষা, অভিজ্ঞতা ও দক্ষতার সংক্ষিপ্ত লিখিত বিবরণ। চাকরির আবেদনে এটিই আপনার প্রথম পরিচয়, তাই সেকশনগুলো গুছিয়ে লিখুন।' },
  { q: 'Formatting of curriculum vitae বলতে কী কী বোঝায়?', a: 'সেকশনের ক্রম, ফন্ট ও তার আকার, মার্জিন, হেডিং ও বুলেটের স্টাইল, তারিখ লেখার ধরন এবং পৃষ্ঠার সংখ্যা। এগুলোর প্রতিটি এই পেজের আলাদা সেকশনে আছে।' },
  { q: 'Professional curriculum vitae format কেমন হয়?', a: 'পরিষ্কার হেডিং, একই ধরনের বুলেট ও তারিখ, সাধারণ ফন্ট, যথেষ্ট ফাঁকা জায়গা এবং পদের সঙ্গে মেলে এমন তথ্য। ডিজাইন যতই সুন্দর হোক, লেখা পড়া কঠিন হলে সেটি পেশাদার দেখায় না।' },
  { q: 'CV format BD আর সাধারণ সিভি ফরমেটে কি তফাত আছে?', a: 'বাংলাদেশের জন্য আলাদা কোনো বাধ্যতামূলক সরকারি সিভি ফরম্যাটের সূত্র আমরা পাইনি। নিয়োগকর্তা বা পোর্টাল যে ফরম্যাট চেয়েছে, সেটি ধরুন। কিছু বলা না থাকলে এই পেজের ক্রম ও লেআউট নিরাপদ।' },
  { q: 'Resume format ও resume templates কি CV থেকে আলাদা?', a: 'বাংলাদেশের চাকরির আবেদনে সাধারণত একই জিনিস বোঝায়, তাই এই পেজের সেকশন-ক্রমই আপনার কাজে লাগবে। টেমপ্লেট খুঁজলে ওপরের প্রিভিউ গ্যালারির Word টেমপ্লেটগুলো দেখুন; অনেকে এগুলোকে resume template বলেও খোঁজেন।' },
  { q: 'Bangladeshi CV format Word file কি ফ্রি?', a: `ওপরের ডাউনলোড অংশের ${FREE_COUNT}টি ফাইল ফ্রি। অন্য Word টেমপ্লেটগুলো পেইড।` },
  { q: 'ফাইল কি DOC, না DOCX?', a: 'ফাইলগুলো DOCX ফরম্যাটে। অনেকে একে DOC file বলেও খোঁজেন, তবে এখানে আলাদা .doc ফাইল নেই।' },
  { q: 'Word না PDF, কোনটি পাঠাব?', a: 'বিজ্ঞপ্তিতে যা চেয়েছে সেটি। কিছু বলা না থাকলে সাধারণত PDF পাঠানো ভালো, আর পরে বদলানোর জন্য Word কপি রেখে দিন।' },
  { q: 'Curriculum vitae template free download পাওয়া যাবে কি?', a: `হ্যাঁ। ওপরের ডাউনলোড অংশে ${FREE_COUNT}টি Word (DOCX) ফাইল আছে। এগুলোই আমাদের free curriculum vitae template; বাকি পূর্ণ ডিজাইনের ফাইল প্রতিটি ৳${P}।` },
  { q: 'CV format free download ও CV template free download কীভাবে করব?', a: 'ওপরের ডাউনলোড অংশে পছন্দের ফরম্যাটের বোতামে চাপ দিন, Word ফাইল নামবে। CV format template free download-এর বাইরে ফ্রি সিভি বিল্ডারে ফর্ম পূরণ করে ফ্রি ডিজাইনে PDF-ও নামানো যায় (প্রিমিয়াম ডিজাইনের জন্য Pro লাগে)।' },
  { q: 'CV format PDF ফ্রি ডাউনলোড করা যাবে কি?', a: 'হ্যাঁ, নিজের সিভির PDF ফ্রিতে বানানো যায়: ফ্রি সিভি বিল্ডারে তথ্য দিয়ে ফ্রি ডিজাইন বেছে PDF নামান (প্রিমিয়াম ডিজাইনে Pro লাগে)। তবে আগে থেকে তৈরি কোনো নমুনা PDF ফাইল আমরা এখনো ডাউনলোডের জন্য দিইনি। ওপরের নমুনা দেখে নিজের তথ্য বসালেই আপনার সিভি ফরমেট পিডিএফ হিসেবে তৈরি হয়ে যাবে।' },
  { q: 'Curriculum vitae sample PDF কোথায় পাব?', a: 'এই পেজে ফ্রেশার ও অভিজ্ঞ প্রার্থীর দুটি পূর্ণ নমুনা সিভি আছে, সব তথ্য কাল্পনিক। আলাদা CV sample PDF ফাইল ডাউনলোডের জন্য এখনো দেওয়া হয়নি। নমুনা দেখে নিজের তথ্য বসিয়ে সিভি বিল্ডারে PDF বানিয়ে নিতে পারেন।' },
  { q: 'Job CV template কোনটি বেছে নেব?', a: 'অনলাইন পোর্টালে আপলোড করলে সাদামাটা, এক-কলামের (ATS ধাঁচ) টেমপ্লেট নিরাপদ। যেখানে মানুষ সরাসরি সিভি পড়বেন, সেখানে ডিজাইনড টেমপ্লেটও চলে। একটি professional CV template আসলে সেটিই, যেখানে লেখা সহজে পড়া যায়। বাছাইয়ের আগে প্রিভিউ দেখে নিন।' },
  { q: 'CV design কেমন হওয়া উচিত?', a: 'অনলাইন পোর্টালের জন্য সাদামাটা, এক-কলামের লেআউট নিরাপদ। যেখানে মানুষ সরাসরি সিভি পড়বেন, সেখানে পরিষ্কার ডিজাইনড লেআউটও চলে। শর্ত একটাই: লেখা যেন সহজে পড়া যায়।' },
  { q: 'Word থেকে curriculum vitae format PDF করব কীভাবে?', a: 'Word-এ ফাইলটি খুলে "Save as" বা "Export" থেকে PDF বেছে নিন। রেডি Word টেমপ্লেট নিলে একইভাবে তথ্য বসিয়ে CV template PDF বানিয়ে নিতে পারেন। পাঠানোর আগে PDF খুলে লেআউট ঠিক আছে কি না দেখে নিন।' },
  { q: 'CV PDF ঠিক আছে কি না কীভাবে যাচাই করব?', a: 'PDF খুলে সব পাতা দেখুন, তারপর লেখা মাউস দিয়ে সিলেক্ট করা যায় কি না পরীক্ষা করুন। না গেলে ফাইলটি আসলে ছবি, আর অনলাইন পোর্টাল সেখান থেকে লেখা পড়তে নাও পারে (SmartRecruiters ছবি-বানানো PDF এড়াতে বলে)। এ জন্য ওপরের PDF অংশের ধাপ অনুসরণ করুন।' },
];

/** Where this page sends readers: related guides, role pages and tools. Plain internal links. */
export const CV_FORMAT_LINKS_HEADING = 'আরও পড়ুন ও ফরম্যাট বেছে নিন';
export const CV_FORMAT_LINKS: { href: string; text: string }[] = [
  { href: '/templates', text: `সব Word CV template (${FREE_COUNT}টি ফ্রি, বাকিগুলো ৳${P})` },
  { href: '/builder', text: 'ফ্রি সিভি বিল্ডার' },
  { href: '/guides/ats-friendly-cv', text: 'ATS-ফ্রেন্ডলি সিভি কী, আর কেন দরকার' },
  { href: '/guides/common-cv-mistakes', text: 'সিভির ১০টি সাধারণ ভুল' },
  { href: '/guides/fresher-cv-guide', text: 'ফ্রেশারের সিভি কীভাবে লিখবেন' },
  { href: '/guides/bank-job-cv-format', text: 'ব্যাংক জবের সিভি ফরম্যাট' },
  { href: '/cv-for-gulf-jobs', text: 'গাল্ফ চাকরির সিভি ফরম্যাট' },
  { href: '/europass-cv', text: 'Europass-ধাঁচের সিভি' },
  { href: '/biodata', text: 'বায়োডাটা বানান' },
  { href: '/tools/cv-checker', text: 'সিভি চেকার' },
  { href: '/tools/professional-cv-photo', text: 'সিভির জন্য পেশাদার ছবি বানান (ফ্রি টুল)' },
];

export const CV_FORMAT_NOTE = 'এই পেজের পরামর্শ সাধারণ নির্দেশনা। নির্দিষ্ট চাকরির বিজ্ঞপ্তিতে যা চাওয়া হয়েছে, সেটিই সবার আগে অনুসরণ করুন।';

// ---------------------------------------------------------------------------------------------
// Worked samples, template gallery, table of contents and sources (added 2026-11-29).
// ---------------------------------------------------------------------------------------------

export interface SampleEntry { head?: string; lines?: string[]; bullets?: string[] }
export interface SampleCv {
  id: string;
  /** The section this sample is shown after. */
  after: string;
  h2: string;
  intro: string;
  /** Visible label: every name, number and date in a sample is invented. */
  label: string;
  name: string;
  contact: string;
  sections: { h: string; entries: SampleEntry[] }[];
}

const SAMPLE_LABEL = 'নমুনা সিভি: নাম, নম্বর, প্রতিষ্ঠান ও সংখ্যা সবই কাল্পনিক। হুবহু কপি না করে নিজের সত্যি তথ্য বসান।';

export const CV_FORMAT_SAMPLES: SampleCv[] = [
  {
    id: 'sample-fresher',
    after: 'sample',
    h2: 'পূর্ণ নমুনা ১: ফ্রেশারের এক পৃষ্ঠার সিভি',
    intro: 'অভিজ্ঞতা কম থাকলে শিক্ষা আগে আসে, তারপর ইন্টার্নশিপ, প্রজেক্ট ও দক্ষতা। নিচের নমুনাটি এক পৃষ্ঠায় ধরে এমন আকারের।',
    label: SAMPLE_LABEL,
    name: 'তানভীর আহমেদ (নমুনা নাম)',
    contact: '০১XXXXXXXXX | tanvir.sample@example.com | ঢাকা',
    sections: [
      { h: 'সারাংশ', entries: [{ lines: ['বিবিএ (মার্কেটিং) গ্র্যাজুয়েট। দুই মাসের সেলস ইন্টার্নশিপ ও একটি ক্লাব-ক্যাম্পেইনের অভিজ্ঞতা আছে। এক্সেলে ডেটা গুছিয়ে রিপোর্ট বানাতে পারি। সেলস এক্সিকিউটিভ পদে আবেদন করছি।'] }] },
      { h: 'শিক্ষা', entries: [
        { head: 'বিবিএ (মার্কেটিং), নমুনা বিশ্ববিদ্যালয়, ২০২৫', lines: ['সিজিপিএ ৩.৪২ (৪.০০-এর মধ্যে)'] },
        { head: 'এইচএসসি (ব্যবসায় শিক্ষা), নমুনা কলেজ, ২০২০', lines: ['জিপিএ ৪.৮০ (৫.০০-এর মধ্যে)'] },
      ] },
      { h: 'ইন্টার্নশিপ ও প্রজেক্ট', entries: [
        { head: 'সেলস ইন্টার্ন, ক নমুনা ট্রেডার্স, জুন–জুলাই ২০২৫', bullets: ['গ্রাহকদের ফোন করে পণ্যের তথ্য জানিয়েছি ও ফলোআপ নোট রেখেছি।', 'সপ্তাহের বিক্রির হিসাব এক্সেলে তুলে ম্যানেজারকে সারসংক্ষেপ দিয়েছি।'] },
        { head: 'ক্যাম্পেইন প্রজেক্ট, বিশ্ববিদ্যালয় মার্কেটিং ক্লাব, ২০২৪', bullets: ['পাঁচজনের দলে একটি ফেসবুক পেজের পোস্ট-পরিকল্পনা সামলেছি।', 'শেষে ফলাফল নিয়ে পাঁচ মিনিটের উপস্থাপনা দিয়েছি।'] },
      ] },
      { h: 'দক্ষতা', entries: [{ bullets: ['এমএস ওয়ার্ড, এক্সেল (ফিল্টার, পিভট টেবিল), পাওয়ারপয়েন্ট', 'গ্রাহকের সঙ্গে ফোন ও মেসেজে যোগাযোগ', 'ভাষা: বাংলা (মাতৃভাষা), ইংরেজি (কর্মক্ষম)'] }] },
      { h: 'প্রশিক্ষণ', entries: [{ lines: ['এক্সেল বেসিক কোর্স, নমুনা প্রশিক্ষণ কেন্দ্র, ২০২৪ (৩০ ঘণ্টা)'] }] },
    ],
  },
  {
    id: 'sample-experienced',
    after: 'fresher-vs-experienced',
    h2: 'পূর্ণ নমুনা ২: অভিজ্ঞ প্রার্থীর সিভি',
    intro: 'অভিজ্ঞতা থাকলে সাম্প্রতিক চাকরি আগে আসে, আর প্রতিটি বুলেটে কাজের সঙ্গে ফল থাকে। এই নমুনাটি এক বা দুই পৃষ্ঠায় ধরে।',
    label: SAMPLE_LABEL,
    name: 'ফারহানা ইসলাম (নমুনা নাম)',
    contact: '০১XXXXXXXXX | farhana.sample@example.com | চট্টগ্রাম',
    sections: [
      { h: 'সারাংশ', entries: [{ lines: ['হিসাব ও আর্থিক প্রতিবেদনে ছয় বছরের অভিজ্ঞতাসম্পন্ন অ্যাকাউন্টস কর্মকর্তা। মাসিক ক্লোজিং, ব্যাংক রিকনসিলিয়েশন ও ভ্যাট রিটার্নে দক্ষ। সিনিয়র অ্যাকাউন্টস এক্সিকিউটিভ পদে আবেদন করছি।'] }] },
      { h: 'কাজের অভিজ্ঞতা', entries: [
        { head: 'অ্যাকাউন্টস অফিসার, খ নমুনা লিমিটেড, ঢাকা (জানুয়ারি ২০২২ থেকে বর্তমান)', bullets: ['মাসিক হিসাব ক্লোজিং পাঁচ কার্যদিবসের মধ্যে শেষ করার দায়িত্বে ছিলাম।', 'ব্যাংক রিকনসিলিয়েশন নিয়মিত করে অমিল এন্ট্রি দ্রুত ধরেছি।', 'দুইজন জুনিয়র সহকর্মীকে এন্ট্রি যাচাইয়ের নিয়ম শিখিয়েছি।'] },
        { head: 'অ্যাকাউন্টস এক্সিকিউটিভ, গ নমুনা ট্রেডিং, চট্টগ্রাম (মার্চ ২০১৯ থেকে ডিসেম্বর ২০২১)', bullets: ['সরবরাহকারীর বিল যাচাই ও পেমেন্টের তালিকা তৈরি করেছি।', 'স্টক ও বিক্রির তথ্য মিলিয়ে ত্রৈমাসিক প্রতিবেদন বানিয়েছি।'] },
      ] },
      { h: 'শিক্ষা', entries: [
        { head: 'এমবিএস (হিসাববিজ্ঞান), নমুনা বিশ্ববিদ্যালয়, ২০১৮', lines: ['প্রথম শ্রেণি'] },
        { head: 'বিবিএস (হিসাববিজ্ঞান), নমুনা কলেজ, ২০১৬', lines: ['দ্বিতীয় শ্রেণি'] },
      ] },
      { h: 'দক্ষতা', entries: [{ bullets: ['Tally ও এক্সেল (VLOOKUP, পিভট টেবিল)', 'ভ্যাট ও আয়করের মাসিক রিটার্ন প্রস্তুতি', 'ভাষা: বাংলা (মাতৃভাষা), ইংরেজি (ভালো)'] }] },
      { h: 'প্রশিক্ষণ', entries: [{ lines: ['ভ্যাট আইন ও রিটার্ন প্রশিক্ষণ, নমুনা ইনস্টিটিউট, ২০২৩ (দুই দিন)'] }] },
    ],
  },
];

/** Templates shown in the preview gallery. Every id must be a real, listed, indexable template with a thumb.webp (tested). */
export const CV_FORMAT_GALLERY_IDS: readonly string[] = [
  'ats-minimalist-single-page',
  'ats-graduate-standard-single-page',
  'ats-classic-professional-2page',
  'ats-banking-standard-bd',
  'creative-graduate-standard-bd',
  'creative-corporate-bd-standard',
  'creative-minimal-modern-1page',
  'creative-academic-teacher-2page',
];

export interface GalleryItem { id: string; href: string; img: string; alt: string; label: string; kind: string }

const pagesBn = (n: number) => `${bn(n)} পৃষ্ঠা`;
export function cvFormatGallery(): GalleryItem[] {
  return CV_FORMAT_GALLERY_IDS.map((id) => {
    const t = findTemplate(id) as Template;
    return {
      id,
      href: `/templates/${id}`,
      img: `/templates/${id}/thumb.webp`,
      alt: `${t.title.en}: Word CV template preview`,
      label: t.title.bn,
      kind: `${t.style === 'ats' ? 'সাদামাটা (ATS ধাঁচ)' : 'ডিজাইনড'}, ${pagesBn(t.pages)}${isFreeTemplate(id) ? `, ${FREE_LABEL.bn}` : ''}`,
    };
  });
}

export const CV_FORMAT_GALLERY_HEADING = 'টেমপ্লেট প্রিভিউ';
export const CV_FORMAT_GALLERY_NOTE = `“ফ্রি” লেখা টেমপ্লেটগুলো বিনামূল্যে, বাকি Word template ৳${P} করে। ছবিতে ক্লিক করে পুরো প্রিভিউ ও বিস্তারিত দেখুন।`;
export const CV_FORMAT_GALLERY_LINKS: { href: string; text: string }[] = [
  { href: '/templates', text: 'সব Word CV template দেখুন' },
  { href: '/templates/category/fresher-cv', text: 'ফ্রেশার সিভি টেমপ্লেট' },
  { href: '/templates/category/bank-job-cv', text: 'ব্যাংক জব সিভি টেমপ্লেট' },
  { href: '/templates/category/teacher-cv', text: 'শিক্ষক সিভি টেমপ্লেট' },
  { href: '/builder', text: 'ফ্রি বিল্ডারে ডিজাইন চেষ্টা করুন' },
];

/** Pointer to the how-to-write article (section-by-section writing lives there, not here). */
export const CV_FORMAT_WRITE_LINK = {
  lead: 'সিভি কিভাবে তৈরি করতে হয়, অর্থাৎ প্রতিটি সেকশন ধাপে ধাপে কীভাবে লিখবেন, তা আছে আলাদা গাইডে:',
  href: '/blog/cv-lekhar-niyom',
  text: 'সিভি লেখার নিয়ম: ৮ ধাপের গাইড',
};

export const CV_FORMAT_TOC_HEADING = 'এই পেজে যা আছে';

/** Outside pages the ATS and PDF statements rest on. The date is the page's own date when it shows one. */
export const CV_FORMAT_SOURCES: Source[] = [
  { title: 'Jobscan: Can ATS read tables and columns? (24 Sep 2026)', url: 'https://www.jobscan.co/blog/resume-tables-columns-ats/' },
  { title: 'SmartRecruiters: Resume parsing (page shows no date; read 29 Nov 2026)', url: 'https://prod-syd.smartrecruiters.com/resources/glossary/resume-parsing' },
  { title: 'Greenhouse Support: Why didn’t the candidate’s resume import correctly? (updated 19 Aug 2026)', url: 'https://support.greenhouse.io/hc/en-us/articles/200721684-Why-didn-t-the-candidate-s-resume-import-correctly' },
  { title: 'Greenhouse Support: Supported formats for resumes and cover letters (updated 19 Aug 2026)', url: 'https://support.greenhouse.io/hc/en-us/articles/360052218132-Supported-file-types-for-resumes-and-cover-letters' },
  { title: 'Microsoft Support: Save or convert to PDF or XPS in Word (updated 19 Nov 2026)', url: 'https://support.microsoft.com/en-us/office/save-or-convert-to-pdf-or-xps-in-word-d85416c5-7d77-4fd6-a216-6f4bf7c7c110' },
];

export type CvFormatSection =
  | { kind: 'block'; b: Block; gallery: boolean }
  | { kind: 'sample'; s: SampleCv };

/** The page body in display order: blocks, each followed by the samples that go after it. The gallery sits inside #design. */
export function cvFormatSections(): CvFormatSection[] {
  return CV_FORMAT_BLOCKS.flatMap((b): CvFormatSection[] => [
    { kind: 'block', b, gallery: b.id === 'design' },
    ...CV_FORMAT_SAMPLES.filter((s) => s.after === b.id).map((s): CvFormatSection => ({ kind: 'sample', s })),
  ]);
}

/** Table of contents entries: every section, then the FAQ and the links. */
export function cvFormatToc(): { id: string; text: string }[] {
  return [
    { id: CV_FORMAT_FREE.id, text: CV_FORMAT_FREE.h2 },
    ...cvFormatSections().map((x) => (x.kind === 'block' ? { id: x.b.id, text: x.b.h2 } : { id: x.s.id, text: x.s.h2 })),
    { id: 'faq', text: CV_FORMAT_FAQ_HEADING },
    { id: 'more', text: CV_FORMAT_LINKS_HEADING },
  ];
}
