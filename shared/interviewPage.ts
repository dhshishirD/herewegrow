// Combined question bank (42 questions) + Bangladesh interview formats, checklist, mistakes & FAQ.
// Shared by src/pages/InterviewPage.tsx, shared/interviewHtml.ts, and shared/seo.ts.

import { Q_GENERAL } from './interviewQ1';
import { Q_WORKPLACE } from './interviewQ2';
import { Q_BANK, Q_GOVT, Q_NGO } from './interviewQ3';
import { Q_SECTOR } from './interviewQ4';
import type { Bi, InterviewQ } from './interviewTypes';
import type { Faq } from './seoPage';

export const INTERVIEW_PATH = '/interview-questions-bangladesh';
export const INTERVIEW_UPDATED = '2026-12-12';
export const INTERVIEW_AUTHOR = { name: 'Daloyar Hassan Shishir', url: 'https://www.dhshishir.com' } as const;

export const INTERVIEW_SEO = {
  title: 'Interview Questions & Answers BD (2026) – Bangla & English',
  description:
    '৪২টি বাংলাদেশি চাকরির ইন্টারভিউ প্রশ্ন ও উত্তর (২০২৬): সার্চ, ব্যাংক/বিসিএস/এনজিও/আইটি ফিল্টার, মক ইন্টারভিউ টাইমার, STAR বিল্ডার ও প্রিন্ট শিট।',
  h1: 'Interview Questions & Answers Bangladesh (2026): চাকরির ইন্টারভিউ প্রশ্ন ও উত্তর',
};

export const INTERVIEW_ANSWER =
  'বাংলাদেশে ব্যাংক, কর্পোরেট, এনজিও বা সরকারি ভাইভায় প্রথম ও সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন হলো "Tell me about yourself" (নিজের সম্পর্কে বলুন)। আপনার উত্তর ১–২ মিনিটের মধ্যে ৩ ধাপে দিন: (১) বর্তমান পরিচয় ও শিক্ষা, (২) প্রাসঙ্গিক অভিজ্ঞতা বা প্রজেক্ট, এবং (৩) এই পদে আপনি কেন উপযুক্ত।';

export const ALL_QUESTIONS: InterviewQ[] = [...Q_GENERAL, ...Q_WORKPLACE, ...Q_BANK, ...Q_GOVT, ...Q_NGO, ...Q_SECTOR];

export interface BdFormat {
  id: string;
  title: Bi;
  stages: Bi;
  focus: Bi;
  note: Bi;
}

export const BD_INTERVIEW_FORMATS: BdFormat[] = [
  {
    id: 'bank',
    title: { en: 'Bank (Govt & Private MTO)', bn: 'ব্যাংক (সরকারি ও প্রাইভেট MTO)' },
    stages: { en: 'MCQ + Written → Panel Viva (10–20 min)', bn: 'MCQ + লিখিত পরীক্ষা → প্যানেল ভাইভা (১০–২০ মিনিট)' },
    focus: { en: 'Banking basics (KYC, CRR/SLR, LC), current economy, calm customer handling, English fluency.', bn: 'ব্যাংকিং বেসিক (KYC, CRR/SLR, LC), সাম্প্রতিক অর্থনীতি, গ্রাহকসেবা ও ইংরেজি যোগাযোগ।' },
    note: { en: 'Typical pattern; always verify exact stages in the bank circular.', bn: 'সাধারণ ধারা; প্রতিটি ব্যাংকের বিজ্ঞপ্তিতে সঠিক ধাপ যাচাই করুন।' },
  },
  {
    id: 'bcs',
    title: { en: 'BCS & Govt Viva', bn: 'বিসিএস ও সরকারি চাকরি ভাইভা' },
    stages: { en: 'Prelim → Written → 200-mark Viva Board', bn: 'প্রিলি → লিখিত → ২০০ নম্বরের ভাইভা বোর্ড' },
    focus: { en: 'Cadre choices, home district & Liberation War, Constitution, academic subject, balanced opinion.', bn: 'ক্যাডার পছন্দক্রম, নিজ জেলা ও মুক্তিযুদ্ধ, সংবিধান, পঠিত বিষয় ও ভারসাম্যপূর্ণ মতামত।' },
    note: { en: 'Typical BPSC pattern; follow your admit card and circular instructions.', bn: 'সাধারণ বিপিএসসি ধারা; অ্যাডমিট কার্ড ও বিজ্ঞপ্তির নির্দেশ অনুসরণ করুন।' },
  },
  {
    id: 'ngo',
    title: { en: 'NGO & Development Sector', bn: 'এনজিও ও ডেভেলপমেন্ট সেক্টর' },
    stages: { en: 'Written/Case Test → Competency Interview', bn: 'লিখিত/কেস টেস্ট → কম্পিটেন্সি ইন্টারভিউ' },
    focus: { en: 'Field readiness, data accuracy, donor reporting, safeguarding & community work (STAR examples).', bn: 'ফিল্ড ভিজিট প্রস্তুতি, তথ্যের নির্ভুলতা, ডোনার রিপোর্টিং ও কমিউনিটি কাজ (STAR উদাহরণ)।' },
    note: { en: 'Typical for BRAC, ASA & INGOs; check each circular.', bn: 'ব্র্যাক, আশা ও আন্তর্জাতিক এনজিওর সাধারণ ধারা; বিজ্ঞপ্তি দেখুন।' },
  },
  {
    id: 'mnc',
    title: { en: 'Corporate, MNC & IT', bn: 'কর্পোরেট, MNC ও আইটি' },
    stages: { en: 'HR Screening → Technical / Case → Final Manager Round', bn: 'HR স্ক্রিনিং → টেকনিক্যাল/কেস → ফাইনাল ম্যানেজার রাউন্ড' },
    focus: { en: 'Problem solving, Excel/stack skills, STAR behavioural examples, culture fit & salary alignment.', bn: 'সমস্যা সমাধান, Excel/টেক দক্ষতা, STAR আচরণগত উদাহরণ ও টিম ফিট।' },
    note: { en: 'Often includes a practical Excel or coding task.', bn: 'প্রায়ই ব্যবহারিক এক্সেল বা কোডিং টাস্ক থাকে।' },
  },
  {
    id: 'online',
    title: { en: 'Online / Video Interview', bn: 'অনলাইন / ভিডিও ইন্টারভিউ (Zoom/Meet)' },
    stages: { en: '20–40 min live video call (sometimes recorded intro)', bn: '২০–৪০ মিনিটের লাইভ ভিডিও কল' },
    focus: { en: 'Clear audio, eye-level camera, quiet lighting, backup mobile hotspot, concise answers.', bn: 'পরিষ্কার অডিও, ক্যামেরার দিকে তাকানো, শান্ত পরিবেশ ও ব্যাকআপ হটস্পট।' },
    note: { en: 'Test mic & link 10 minutes early.', bn: '১০ মিনিট আগে মাইক ও লিংক টেস্ট করুন।' },
  },
];

export interface ChecklistItem {
  id: string;
  group: 'docs' | 'before' | 'day';
  text: Bi;
}

export const PREP_CHECKLIST: ChecklistItem[] = [
  { id: 'cv-copies', group: 'docs', text: { en: '2 clean printed copies of your updated CV (know every date on it)', bn: 'আপডেটেড সিভির ২টি পরিষ্কার প্রিন্ট কপি (সব তারিখ মুখস্থ রাখুন)' } },
  { id: 'photos-nid', group: 'docs', text: { en: 'Passport-size photos (2–4 copies), NID & original certificates + photocopies', bn: 'পাসপোর্ট ছবি (২–৪ কপি), NID ও মূল সনদ + ফটোকপি' } },
  { id: 'admit-circular', group: 'docs', text: { en: 'Admit card / interview call email & saved copy of the job circular', bn: 'অ্যাডমিট কার্ড / ইন্টারভিউ কল ইমেইল ও জব সার্কুলারের কপি' } },
  { id: 'research-10m', group: 'before', text: { en: '10-minute research: company products/services, recent news & role duties', bn: '১০ মিনিটের রিসার্চ: প্রতিষ্ঠানের পণ্য/সেবা ও পদের দায়িত্ব' } },
  { id: 'practice-intro', group: 'before', text: { en: 'Practise your 90-second "Tell me about yourself" and 2 STAR stories aloud', bn: '৯০ সেকেন্ডের নিজের পরিচয় ও ২টি STAR গল্প জোরে বলে অনুশীলন' } },
  { id: 'dress-iron', group: 'before', text: { en: 'Formal outfit prepared & ironed (neutral shirt/blouse, clean shoes)', bn: 'ফরমাল পোশাক ও জুতা আগে থেকেই প্রস্তুত ও ইস্ত্রি করা' } },
  { id: 'arrive-early', group: 'day', text: { en: 'Arrive 15 minutes early (or test Zoom/Meet mic & hotspot 10 min before)', bn: '১৫ মিনিট আগে পৌঁছানো (অনলাইন হলে ১০ মিনিট আগে মাইক ও হটস্পট টেস্ট)' } },
  { id: 'questions-ready', group: 'day', text: { en: 'Prepare 2 smart questions to ask the interviewer at the end', bn: 'শেষে ইন্টারভিউয়ারকে জিজ্ঞেস করার জন্য ২টি ভালো প্রশ্ন ঠিক রাখা' } },
];

export const MISTAKES_TABLE = {
  head: ['সাধারণ ভুল (Avoid)', 'সঠিক উপায় (Do this instead)'],
  rows: [
    ['সিভি লাইন ধরে মুখস্থ বলা', '৯০ সেকেন্ডে বর্তমান → অতীত → ভবিষ্যৎ বলুন'],
    ['"আমার কোনো দুর্বলতা নেই" বা "আমি বেশি পরিশ্রম করি"', 'অ-জরুরি একটি বাস্তব দুর্বলতা ও উন্নতির ধাপ বলুন'],
    ['আগের বস বা কোম্পানির সমালোচনা করা', 'ইতিবাচকভাবে শেখা ও নতুন দায়িত্বের আগ্রহের কথা বলুন'],
    ['রিসার্চ ছাড়া "এটি খুব নামকরা প্রতিষ্ঠান" বলা', 'তাদের নির্দিষ্ট একটি পণ্য, প্রজেক্ট বা সেবার নাম বলুন'],
    ['শেষে "কোনো প্রশ্ন নেই" বলা বা শুধু বেতন-ছুটি জিজ্ঞেস করা', 'প্রথম ৬ মাসের সাফল্য বা টিম কাঠামো নিয়ে প্রশ্ন করুন'],
  ],
};

export const INTERVIEW_FAQ: Faq[] = [
  {
    q: 'ইন্টারভিউতে "Tell me about yourself" ইংরেজিতে বলব নাকি বাংলায়?',
    a: 'প্রশ্নকর্তা যে ভাষায় প্রশ্ন করবেন, সেই ভাষাতেই উত্তর দিন। প্রাইভেট ব্যাংক, কর্পোরেট, আইটি ও এনজিও-তে সাধারণত ইংরেজিতে প্রশ্ন করা হয়; সরকারি ও বিসিএস ভাইভায় বাংলা বা ইংরেজি উভয়ই হতে পারে।',
  },
  {
    q: 'ফ্রেশারদের ইন্টারভিউতে কাজের অভিজ্ঞতা না থাকলে কী বলব?',
    a: 'অভিজ্ঞতা না থাকলে আপনার ইন্টার্নশিপ, বিশ্ববিদ্যালয়ের থিসিস/ফাইনাল প্রজেক্ট, ক্লাব বা ভলান্টিয়ারিং এবং বাস্তব সফটওয়্যার দক্ষতার (Excel, Tally, GitHub ইত্যাদি) উদাহরণ দিন।',
  },
  {
    q: 'STAR পদ্ধতি (STAR Method) কী?',
    a: 'আচরণগত প্রশ্নের (Behavioural Questions) উত্তর দেওয়ার আন্তর্জাতিক কাঠামো: Situation (পরিস্থিতি), Task (আপনার দায়িত্ব), Action (আপনি কী করেছেন), Result (কী ফলাফল এসেছে)।',
  },
  {
    q: 'ইন্টারভিউয়ে কী ধরনের পোশাক পরা উচিত?',
    a: 'কর্পোরেট ও ব্যাংকের জন্য ফরমাল শার্ট-প্যান্ট (প্রয়োজনে ব্লেজার/টাই) অথবা পরিপাটি সালোয়ার-কামিজ/ফরমাল শাড়ি। উজ্জ্বল রঙ এড়িয়ে হালকা ও মার্জিত রঙ বেছে নিন।',
  },
  {
    q: 'বেতন কত আশা করেন জিজ্ঞেস করলে কী বলব?',
    a: 'আগে থেকে বাজারদর জেনে যুক্তিসঙ্গত একটি রেঞ্জ (যেমন ২৫,০০০–৩০,০০০ টাকা) বলুন এবং প্রতিষ্ঠানের বেতন কাঠামো অনুযায়ী আলোচনায় আগ্রহী বলে জানান।',
  },
  {
    q: 'এই পেজের মক ইন্টারভিউ ও বিল্ডার কি ফ্রি এবং নিরাপদ?',
    a: 'হ্যাঁ, সম্পূর্ণ ফ্রি এবং কোনো লগইন লাগে না। আপনার লেখা উত্তর, সেভ করা প্রশ্ন ও চেকলিস্ট কেবল আপনার ব্রাউজারেই (localStorage) থাকে—সার্ভারে পাঠানো হয় না।',
  },
];

export const INTERVIEW_LINKS: { href: string; text: string }[] = [
  { href: '/blog/tell-me-about-yourself', text: '“নিজের সম্পর্কে বলুন” — ৩ লাইনের বিস্তারিত গাইড' },
  { href: '/blog/no-call-after-apply', text: 'আবেদন করেও ইন্টারভিউ কল পান না কেন? (৭টি কারণ)' },
  { href: '/builder', text: 'ফ্রি অনলাইন সিভি বিল্ডার (ইন্টারভিউ-রেডি সিভি)' },
  { href: '/tools/cv-checker', text: 'ফ্রি CV চেকার (ATS স্কোর দেখুন)' },
  { href: '/job-circular-bangladesh', text: 'বাংলাদেশ জব সার্কুলার পোর্টাল ২০২৬' },
  { href: '/top-companies-salary-bangladesh', text: 'টপ কোম্পানি ও ব্যাংকের ফ্রেশার বেতন ২০২৬' },
  { href: '/careers/bcs-cadre-overview', text: 'বিসিএস ক্যাডার গাইড ও ভাইভা প্রস্তুতি' },
  { href: '/careers/bank-officer', text: 'ব্যাংক অফিসার ক্যারিয়ার ও বেতন ২০২৬' },
];
