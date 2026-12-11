// Copy and structured data for /interview-questions-bangladesh (Interview Questions & Answers Hub).
// Shared by src/pages/InterviewPage.tsx, shared/interviewHtml.ts, and shared/seo.ts.

import { type Block, type Faq } from './seoPage';

export const INTERVIEW_PATH = '/interview-questions-bangladesh';
export const INTERVIEW_UPDATED = '2026-12-12';
export const INTERVIEW_AUTHOR = { name: 'Daloyar Hassan Shishir', url: 'https://www.dhshishir.com' } as const;

export const INTERVIEW_SEO = {
  title: 'Interview Questions & Answers BD (2026) – Bangla & English',
  description:
    'বাংলাদেশে চাকরির ইন্টারভিউ প্রশ্ন ও উত্তর (২০২৬): "নিজের সম্পর্কে বলুন", ব্যাংক ও কর্পোরেট HR প্রশ্ন, বিসিএস ভাইভা টিপস ও কপি-পেস্ট নমুনা।',
  h1: 'Interview Questions & Answers Bangladesh (2026): চাকরির ইন্টারভিউ প্রশ্ন ও উত্তর',
};

export const INTERVIEW_ANSWER =
  'বাংলাদেশে ব্যাংক, কর্পোরেট, এনজিও বা সরকারি ভাইভায় প্রথম ও সবচেয়ে গুরুত্বপূর্ণ প্রশ্ন হলো "Tell me about yourself" (নিজের সম্পর্কে বলুন)। আপনার উত্তর ১–২ মিনিটের মধ্যে ৩ ধাপে দিন: (১) বর্তমান পরিচয় ও শিক্ষা, (২) প্রাসঙ্গিক অভিজ্ঞতা বা প্রজেক্ট, এবং (৩) এই পদে আপনি কেন উপযুক্ত।';

export interface InterviewQA {
  id: string;
  category: 'intro' | 'corporate' | 'govt' | 'ngo';
  categoryLabel: string;
  question: string;
  questionBn: string;
  howToAnswer: string;
  sampleEn: string;
  sampleBn: string;
}

export const INTERVIEW_QAS: InterviewQA[] = [
  {
    id: 'tell-me-about-yourself',
    category: 'intro',
    categoryLabel: 'ফ্রেশার ও নিজের পরিচয়',
    question: 'Tell me about yourself / Introduce yourself',
    questionBn: 'নিজের সম্পর্কে বলুন',
    howToAnswer: 'সিভি মুখস্থ না বলে বর্তমান শিক্ষা/কাজ + ১টি বাস্তব দক্ষতা বা অর্জন + এই পদে আবেদনের কারণ বলুন।',
    sampleEn:
      'I recently completed my BBA in Accounting from [University]. During my 3-month internship at [Company], I handled daily voucher entry and bank reconciliation in Tally and Excel. I am excited to apply these skills as a Junior Accountant on your team.',
    sampleBn:
      'আমি সম্প্রতি [বিশ্ববিদ্যালয়] থেকে [বিষয়]-এ স্নাতক সম্পন্ন করেছি। ইন্টার্নশিপ/আগের কাজে আমি [নির্দিষ্ট কাজ বা প্রজেক্ট] করেছি। আপনার প্রতিষ্ঠানের [পদের নাম] পদে আমার এই দক্ষতা কাজে লাগাতে চাই।',
  },
  {
    id: 'why-should-we-hire-you',
    category: 'corporate',
    categoryLabel: 'ব্যাংক ও কর্পোরেট',
    question: 'Why should we hire you?',
    questionBn: 'আমরা আপনাকে কেন নেব?',
    howToAnswer: 'বিজ্ঞপ্তির ২টি মূল চাহিদার সাথে আপনার প্রমাণিত দক্ষতা মিলিয়ে দেখান।',
    sampleEn:
      'Your job circular emphasizes Excel reporting and client follow-up. In my previous role, I maintained weekly sales trackers for 40+ clients without missing a deadline, so I can contribute from week one.',
    sampleBn:
      'বিজ্ঞপ্তিতে আপনারা Excel রিপোর্টিং ও ক্লায়েন্ট ফলো-আপের কথা বলেছেন। আমি আগের প্রতিষ্ঠানে নিয়মিত রিপোর্ট ও ক্লায়েন্ট যোগাযোগ সামলেছি, তাই শুরু থেকেই টিমে অবদান রাখতে পারব।',
  },
  {
    id: 'strengths-weaknesses',
    category: 'intro',
    categoryLabel: 'ফ্রেশার ও নিজের পরিচয়',
    question: 'What are your strengths and weaknesses?',
    questionBn: 'আপনার সবল দিক ও দুর্বল দিক কী?',
    howToAnswer: 'দুর্বল দিক হিসেবে এমন কিছু বলুন যা আপনি ইতোমধ্যে উন্নত করছেন (কাজের মৌলিক দক্ষতা নয়)।',
    sampleEn:
      'My strength is staying organized under tight deadlines using checklists. Earlier I used to spend too much time double-checking minor formatting, so I now set strict time blocks to balance speed and accuracy.',
    sampleBn:
      'আমার সবল দিক হলো ডেডলাইন মেনে গুছিয়ে কাজ করা। আগে ছোটখাটো ফরম্যাটিংয়ে বেশি সময় দিতাম, তবে এখন টাইম-বক্সিং করে গতি ও নিখুঁত কাজের ভারসাম্য রাখি।',
  },
  {
    id: 'salary-expectation',
    category: 'corporate',
    categoryLabel: 'ব্যাংক ও কর্পোরেট',
    question: 'What is your salary expectation?',
    questionBn: 'আপনার বেতনের প্রত্যাশা কত?',
    howToAnswer: 'আগে থেকে বাজারদর জেনে একটি যুক্তিসঙ্গত রেঞ্জ দিন এবং আলোচনা-সাপেক্ষ রাখুন।',
    sampleEn:
      'Based on the role responsibilities and market range for this level in Dhaka, I expect between BDT [X] and [Y], though I am open to discussing your company structure.',
    sampleBn:
      'এই পদের দায়িত্ব ও বর্তমান বাজারদর অনুযায়ী আমার প্রত্যাশা [X] থেকে [Y] হাজার টাকা, তবে প্রতিষ্ঠানের বেতন কাঠামো অনুযায়ী আলোচনায় আমি আগ্রহী।',
  },
  {
    id: 'why-bank-or-company',
    category: 'corporate',
    categoryLabel: 'ব্যাংক ও কর্পোরেট',
    question: 'Why do you want to join our bank / company?',
    questionBn: 'আপনি কেন আমাদের ব্যাংক বা কোম্পানিতে কাজ করতে চান?',
    howToAnswer: 'প্রতিষ্ঠানের আসল কোনো সেবা, শাখা নেটওয়ার্ক বা গ্রোথের কথা উল্লেখ করুন।',
    sampleEn:
      'I follow your strong digital banking growth and SME focus in Bangladesh. Joining your trainee officer programme offers structured learning and long-term career progression.',
    sampleBn:
      'বাংলাদেশে আপনাদের ডিজিটাল সার্ভিস ও কর্মপরিবেশের সুনাম রয়েছে। এখানে কাজ করলে আমি যেমন শেখার সুযোগ পাব, তেমনি দীর্ঘমেয়াদি ক্যারিয়ার গড়তে পারব।',
  },
  {
    id: 'bcs-govt-viva',
    category: 'govt',
    categoryLabel: 'সরকারি ও বিসিএস ভাইভা',
    question: 'Why do you want to join government service / this cadre?',
    questionBn: 'সরকারি চাকরি বা এই ক্যাডারে কেন আসতে চান?',
    howToAnswer: 'বাস্তবসম্মত ও বিনয়ী উত্তর দিন—জনসেবা, স্থায়িত্ব এবং আপনার পড়াশোনার সাথে মিল দেখান।',
    sampleEn:
      'Public administration allows me to apply my academic training directly to field-level service delivery and policy implementation across Bangladesh.',
    sampleBn:
      'সরকারি চাকরির মাধ্যমে সরাসরি মাঠপর্যায়ে মানুষের সেবা ও নীতিনির্ধারণে অংশ নেওয়ার সুযোগ রয়েছে, যা আমার পড়াশোনা ও আগ্রহের সাথে সামঞ্জস্যপূর্ণ।',
  },
  {
    id: 'ngo-field-readiness',
    category: 'ngo',
    categoryLabel: 'এনজিও (NGO)',
    question: 'Are you comfortable with field visits and remote postings?',
    questionBn: 'আপনি কি ফিল্ড ভিজিট বা ঢাকার বাইরে কাজ করতে প্রস্তুত?',
    howToAnswer: 'এনজিও ইন্টারভিউতে সরাসরি "হ্যাঁ" বলুন এবং আগের কোনো ভলান্টিয়ারিং বা ভ্রমণের অভিজ্ঞতা যোগ করুন।',
    sampleEn:
      'Yes, I am fully comfortable with regular field visits and district postings. During university, I volunteered in community outreach programmes outside Dhaka.',
    sampleBn:
      'জি, আমি নিয়মিত ফিল্ড ভিজিট ও জেলার বাইরে কাজ করতে সম্পূর্ণ প্রস্তুত। ছাত্রজীবনেও আমি স্বেচ্ছাসেবী কার্যক্রমে মাঠপর্যায়ে কাজ করেছি।',
  },
];

export const INTERVIEW_BLOCKS: Block[] = [
  {
    id: 'checklist',
    h2: 'ইন্টারভিউয়ের আগে আবশ্যক প্রস্তুতি ও কাগজপত্র',
    p: [
      'বাংলাদেশে ইন-পার্সন বা অনলাইন ইন্টারভিউয়ের আগে নিচের কাগজ ও প্রস্তুতি নিশ্চিত করুন:',
    ],
    ul: [
      'আপডেটেড সিভির ২টি প্রিন্ট কপি (সব তথ্য ও তারিখ নিজের মুখস্থ রাখুন)।',
      'পাসপোর্ট সাইজ ছবি (২–৪ কপি), জাতীয় পরিচয়পত্র (NID) ও সব মূল সনদের ফটোকপি।',
      'কোম্পানি ও পদের নাম সম্পর্কে ৫ মিনিটের রিসার্চ (তাদের মূল পণ্য/সেবা কী)।',
      'অনলাইন ইন্টারভিউ হলে শান্ত ঘর, স্থিতিশীল ইন্টারনেট ও ক্যামেরা/মাইক্রোফোন টেস্ট।',
    ],
  },
];

export const INTERVIEW_FAQ: Faq[] = [
  {
    q: 'ইন্টারভিউতে "Tell me about yourself" ইংরেজিতে বলব নাকি বাংলায়?',
    a: 'প্রশ্নকর্তা যে ভাষায় প্রশ্ন করবেন, সেই ভাষাতেই উত্তর দিন। প্রাইভেট ব্যাংক, কর্পোরেট ও এনজিও-তে সাধারণত ইংরেজিতে প্রশ্ন করা হয়; সরকারি বা কিছু দেশীয় প্রতিষ্ঠানে বাংলায় হয়।',
  },
  {
    q: 'ফ্রেশারদের ইন্টারভিউতে অভিজ্ঞতা না থাকলে কী বলব?',
    a: 'অভিজ্ঞতা না থাকলে আপনার ইন্টার্নশিপ, বিশ্ববিদ্যালয়ের থিসিস/প্রজেক্ট, ক্লাব বা ভলান্টিয়ারিং এবং সফটওয়্যার দক্ষতার (Excel, Tally, Canva ইত্যাদি) উদাহরণ দিন।',
  },
  {
    q: 'ইন্টারভিউয়ে কী ধরনের পোশাক পরা উচিত?',
    a: 'কর্পোরেট ও ব্যাংকের জন্য ফরমাল শার্ট-প্যান্ট (চাইলে ব্লেজার/টাই) অথবা পরিপাটি সালোয়ার-কামিজ/ফরমাল শাড়ি। উজ্জ্বল জাঁকজমকপূর্ণ রঙ এড়িয়ে হালকা ও মার্জিত রঙ বেছে নিন।',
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
];
