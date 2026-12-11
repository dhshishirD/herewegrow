// Copy and structured data for /job-circular-bangladesh (Bangladesh Job Circulars Hub).
// Shared by the React page (src/pages/JobCircularsPage.tsx), the build-time prerender (shared/jobCircularsHtml.ts),
// and the route SEO metadata (shared/seo.ts) so search engines and visitors see the exact same facts.

import { type Block, type Faq } from './seoPage';

export const JOB_CIRCULARS_PATH = '/job-circular-bangladesh';
export const JOB_CIRCULARS_UPDATED = '2026-12-12';
export const JOB_CIRCULARS_AUTHOR = { name: 'Daloyar Hassan Shishir', url: 'https://www.dhshishir.com' } as const;

export const JOB_CIRCULARS_SEO = {
  title: 'Job Circular Bangladesh (2026) – Govt, Bank & NGO Portal',
  description:
    'সরকারি চাকরির খবর, ব্যাংক, এনজিও ও প্রাইভেট job circular যাচাই, অফিসিয়াল পোর্টাল (Teletalk, BPSC, BB, BOESL), ছবি-স্বাক্ষর মাপ ও ATS সিভি গাইড।',
  h1: 'Job Circular Bangladesh (2026): সরকারি চাকরির খবর, ব্যাংক ও এনজিও পোর্টাল',
};

export const JOB_CIRCULARS_ANSWER =
  'বাংলাদেশে যেকোনো সরকারি, ব্যাংক বা এনজিও জব সার্কুলারে (Job Circular) আবেদন করার আগে মূল প্রতিষ্ঠানের অফিসিয়াল ওয়েবসাইটে বিজ্ঞপ্তি যাচাই করুন। Teletalk (alljobs.teletalk.com.bd), BPSC (bpsc.gov.bd), Bangladesh Bank (erecruitment.bb.org.bd) এবং বিদেশে সরকারিভাবে BOESL (boesl.gov.bd) হলো প্রধান যাচাইকৃত পোর্টাল।';

export interface OfficialPortal {
  id: 'govt' | 'bcs' | 'bank' | 'ngo' | 'overseas';
  sector: string;
  name: string;
  url: string;
  domain: string;
  covers: string;
  cvTip: string;
}

export const OFFICIAL_PORTALS: OfficialPortal[] = [
  {
    id: 'govt',
    sector: 'Govt Job Circular (সকল সরকারি চাকরির খবর)',
    name: 'Teletalk AllJobs Portal',
    url: 'https://alljobs.teletalk.com.bd',
    domain: 'alljobs.teletalk.com.bd',
    covers: 'মন্ত্রণালয়, অধিদপ্তর, জেলা প্রশাসকের কার্যালয় ও সরকারি প্রতিষ্ঠানের অনলাইন আবেদন।',
    cvTip: 'আবেদনের আগে ৩০০×৩০০ পিক্সেল ছবি ও ৩০০×৮০ পিক্সেল স্বাক্ষর প্রস্তুত রাখুন।',
  },
  {
    id: 'bcs',
    sector: 'BCS Circular (বিসিএস ও নন-ক্যাডার)',
    name: 'Bangladesh Public Service Commission (BPSC)',
    url: 'https://www.bpsc.gov.bd',
    domain: 'bpsc.gov.bd',
    covers: 'বিসিএস ক্যাডার ও নন-ক্যাডার (৯ম–১২তম গ্রেড) বিজ্ঞপ্তি, সিলেবাস ও ফলাফল।',
    cvTip: 'ক্যাডার পছন্দক্রম ও বয়সসীমা মূল বিজ্ঞপ্তির কাট-অফ তারিখ অনুযায়ী মিলিয়ে নিন।',
  },
  {
    id: 'bank',
    sector: 'Bank Job Circular (সরকারি ও প্রাইভেট ব্যাংক)',
    name: 'Bangladesh Bank eRecruitment',
    url: 'https://erecruitment.bb.org.bd',
    domain: 'erecruitment.bb.org.bd',
    covers: 'ব্যাংকার্স সিলেকশন কমিটি (BSC)-এর অধীন রাষ্ট্রায়ত্ত ব্যাংক ও আর্থিক প্রতিষ্ঠানের নিয়োগ।',
    cvTip: 'প্রাইভেট ব্যাংক ও MTO পদের জন্য ১–২ পৃষ্ঠার ATS-ফ্রেন্ডলি ব্যাংকিং সিভি ব্যবহার করুন।',
  },
  {
    id: 'ngo',
    sector: 'NGO Job Circular (ব্র্যাক ও উন্নয়ন সংস্থা)',
    name: 'BRAC Careers & NGO Portals',
    url: 'https://careers.brac.net',
    domain: 'careers.brac.net',
    covers: 'ব্র্যাক, আশা ও দেশি-বিদেশি এনজিও-র প্রজেক্ট ও ফিল্ড পর্যায়ের নিয়োগ বিজ্ঞপ্তি।',
    cvTip: 'এনজিও সিভিতে ডোনার রিপোর্টিং, ফিল্ড ভিজিট ও প্রজেক্টের ফলাফল সংক্ষেপে লিখুন।',
  },
  {
    id: 'overseas',
    sector: 'Overseas / BOESL Apply (সরকারিভাবে বিদেশে চাকরি)',
    name: 'BOESL (Bangladesh Overseas Employment and Services Ltd.)',
    url: 'https://boesl.gov.bd',
    domain: 'boesl.gov.bd',
    covers: 'জর্ডান, দক্ষিণ কোরিয়া, জাপান ও ইউরোপে সরকারিভাবে বৈধ কর্মী নিয়োগ।',
    cvTip: 'বিদেশের চাকরির জন্য পরিষ্কার Europass-ধাঁচের সিভি বা আন্তর্জাতিক ফরম্যাট ব্যবহার করুন।',
  },
];

export const JOB_CIRCULARS_BLOCKS: Block[] = [
  {
    id: 'today-checklist',
    h2: 'আজকের সরকারি ও বেসরকারি চাকরির খবর যাচাইয়ের ৫ ধাপ',
    p: [
      'ফেসবুক পোস্ট বা অচেনা ব্লগের স্ক্রিনশট দেখে সরাসরি আবেদন করবেন না। ভুয়া বিজ্ঞপ্তি এড়াতে প্রতিটি job circular নিচের ৫টি ধাপে মিলিয়ে নিন:',
    ],
    ul: [
      '১. অফিসিয়াল ডোমেইন দেখুন: সরকারি ওয়েবসাইটে .gov.bd বা teletalk.com.bd আছে কি না নিশ্চিত হন।',
      '২. আবেদনের শেষ তারিখ (Deadline): সময়সীমা শেষ হয়েছে কি না এবং বয়স গণনার তারিখ (Cut-off date) মিলিয়ে নিন।',
      '৩. শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা: বিজ্ঞপ্তিতে চাওয়া ডিগ্রি, সিজিপিএ বা অভিজ্ঞতার বছর আপনার সিভির সাথে মিলছে কি না দেখুন।',
      '৪. বিকাশ/নগদ প্রতারণা এড়ান: চাকরির বা ইন্টারভিউয়ের জন্য ব্যক্তিগত নম্বরে টাকা চাইলে তা প্রতারণা—অবিলম্বে এড়িয়ে চলুন।',
      '৫. সঠিক ফরম্যাটে আবেদন: অনলাইন ফর্মের পাশাপাশি ইমেইলে বা পোর্টালে পদের নাম অনুযায়ী কাস্টমাইজড সিভি পাঠান।',
    ],
  },
  {
    id: 'cv-match',
    h2: 'কোন চাকরির সার্কুলারে কোন ধরনের সিভি দেবেন?',
    p: [
      'একই সিভি সব জায়গায় পাঠালে ইন্টারভিউ কল পাওয়ার সুযোগ কমে যায়। বিজ্ঞপ্তির ধরন অনুযায়ী সিভি বাছাই করুন:',
    ],
    ul: [
      'প্রাইভেট কোম্পানি ও ব্যাংক (Bank / Corporate): ১–২ পৃষ্ঠার পরিষ্কার ATS-ফ্রেন্ডলি সিভি ও প্রফেশনাল ইমেইল বডি।',
      'এনজিও ও ডেভেলপমেন্ট সেক্টর (NGO Job Circular): প্রজেক্ট অভিজ্ঞতা, ডোনার ও ফিল্ড দক্ষতাসম্পন্ন ২ পৃষ্ঠার সিভি।',
      'ইউরোপ বা বিদেশে আবেদন (Europass / BOESL): আন্তর্জাতিক বা Europass-ধাঁচের সিভি (CEFR ভাষা লেভেলসহ)।',
      'সরকারি অনলাইন আবেদন (Teletalk / BPSC): সঠিক মাপের ছবি (৩০০×৩০০) ও স্বাক্ষর (৩০০×৮০ পিক্সেল)।',
    ],
  },
];

export const JOB_CIRCULARS_FAQ: Faq[] = [
  {
    q: 'আজকের সরকারি চাকরির খবর (Govt Job Circular Today) কোথায় যাচাই করব?',
    a: 'সবচেয়ে নির্ভরযোগ্য মাধ্যম হলো সংশ্লিষ্ট মন্ত্রণালয় বা প্রতিষ্ঠানের নিজস্ব .gov.bd ওয়েবসাইট, Teletalk AllJobs (alljobs.teletalk.com.bd) এবং বিসিএস/নন-ক্যাডারের জন্য bpsc.gov.bd।',
  },
  {
    q: 'সরকারি চাকরির আবেদনে ছবি ও স্বাক্ষরের মাপ কত লাগে?',
    a: 'অধিকাংশ Teletalk ও সরকারি ফর্মে ছবি ৩০০×৩০০ পিক্সেল (সর্বোচ্চ ১০০ KB) এবং স্বাক্ষর ৩০০×৮০ পিক্সেল (সর্বোচ্চ ৬০ KB) লাগে। আমাদের ফ্রি Photo & Signature Resizer টুল দিয়ে মুহূর্তেই মাপ ঠিক করতে পারবেন।',
  },
  {
    q: 'ব্যাংক ও এনজিও চাকরির সার্কুলারের জন্য কোন সিভি ফরম্যাট ভালো?',
    a: 'ব্যাংক ও কর্পোরেট পদের জন্য ১–২ পৃষ্ঠার ATS-ফ্রেন্ডলি সিভি এবং এনজিও-র জন্য প্রজেক্ট ও ফলাফলভিত্তিক সিভি সবচেয়ে কার্যকর।',
  },
  {
    q: 'ভুয়া জব সার্কুলার চেনার উপায় কী?',
    a: 'ব্যক্তিগত মোবাইল নম্বরে বিকাশ/নগদে ফি চাওয়া, @gmail.com/@yahoo.com দিয়ে নিয়োগ বিজ্ঞপ্তি দেওয়া, অথবা কোনো পরীক্ষা ছাড়াই চাকরি/ভিসার নিশ্চয়তা দেওয়া—এগুলো ভুয়া সার্কুলারের প্রধান লক্ষণ।',
  },
];

export const JOB_CIRCULARS_LINKS: { href: string; text: string }[] = [
  { href: '/tools/photo-signature-resizer', text: 'ছবি ও স্বাক্ষর রিসাইজার (৩০০×৩০০ ও ৩০০×৮০)' },
  { href: '/tools/scam-shield', text: 'জব স্ক্যাম শিল্ড: ভুয়া চাকরির বিজ্ঞপ্তি যাচাই' },
  { href: '/tools/cv-checker', text: 'ফ্রি CV চেকার (ATS স্কোর দেখুন)' },
  { href: '/builder', text: 'ফ্রি অনলাইন সিভি বিল্ডার' },
  { href: '/templates', text: 'সব সিভি টেমপ্লেট (ব্যাংক, এনজিও, ফ্রেশার)' },
  { href: '/europass-cv', text: 'ইউরোপাস সিভি ফরম্যাট ও ফ্রি মেকার' },
  { href: '/careers/bcs-cadre-overview', text: 'বিসিএস ক্যাডার গাইড ও বেতন ২০২৬' },
  { href: '/careers/bank-officer', text: 'ব্যাংক অফিসার ক্যারিয়ার ও বেতন ২০২৬' },
  { href: '/blog/job-application-email', text: 'ইমেইলে চাকরির আবেদন ও কপি-পেস্ট নমুনা' },
];
