// /top-companies-salary-bangladesh: fresher salary guide for the top banks and companies in Bangladesh.
// Only sourced figures are shown. A company with no public figure says so instead of getting an estimate.
// Used by the build (shared/salaryHtml.ts) and the React page (src/pages/SalaryPage.tsx).
import { EUROPASS_AUTHOR } from './europassPages';
import type { Block, Faq, Source } from './seoPage';

export const SALARY_PATH = '/top-companies-salary-bangladesh';
/** Day this page's content last changed. Bump by hand when the copy or a figure is edited. */
export const SALARY_UPDATED = '2026-11-29';
/** Day the outside sources below were opened and read. */
export const SALARY_CHECKED = '2026-11-29';
export const SALARY_AUTHOR = EUROPASS_AUTHOR;

const bn = (n: number | string): string => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const tk = (n: number): string => `${bn(n.toLocaleString('en-IN'))} টাকা`;

export const SALARY_SEO = {
  title: 'টপ ব্যাংক ও কোম্পানির ফ্রেশার বেতন, বাংলাদেশ ২০২৬ | HWG',
  description: 'বাংলাদেশের টপ ব্যাংক ও NBFI-র ম্যানেজমেন্ট ট্রেইনি বেতন ২০২৬: City Bank, MTB, AB Bank, IDLC। সোর্স ও তারিখসহ, ইন্ডাস্ট্রি রেঞ্জ ও FAQ।',
  h1: 'বাংলাদেশের টপ ব্যাংক ও কোম্পানির ফ্রেশার বেতন (২০২৬)',
} as const;

export interface TraineeRow { org: string; programme: string; during: number; after: number | null }

/** Ranked by the salary stated for the training period, ties broken by the figure after confirmation. Only programmes that published a figure. */
export const TRAINEE_ROWS: TraineeRow[] = [
  { org: 'The City Bank', programme: 'City Youth Leadership Programme', during: 80000, after: 100000 },
  { org: 'Mutual Trust Bank (MTB)', programme: 'Management Trainee', during: 75000, after: 93500 },
  { org: 'AB Bank', programme: 'MTO programme (২৪ মাস)', during: 75000, after: 90000 },
  { org: 'IDLC Finance', programme: 'Youth Leadership Programme', during: 75000, after: null },
  { org: 'IPDC Finance', programme: 'Unbounders (১৮ মাস)', during: 75000, after: null },
];

export const SALARY_ANSWER =
  `২০২৬ সালে বাংলাদেশের টপ ব্যাংক ও NBFI-র ম্যানেজমেন্ট ট্রেইনি প্রোগ্রামে ট্রেনিং চলাকালে মাসিক বেতন প্রকাশিত তথ্যে ${tk(75000)} থেকে ${tk(80000)}। ট্রেনিং শেষে কনফার্মেশনের পর City Bank-এ ${tk(100000)}, MTB-তে ${tk(93500)} ও AB Bank-এ ${tk(90000)}। বাকি ইন্ডাস্ট্রির ফ্রেশার বেতন ধরনভেদে অনেক কম হতে পারে। কোম্পানির নিজস্ব তথ্য না থাকলে আমরা অনুমান বসাইনি।`;

const PA = { title: 'Prothom Alo English: 11 organisations offer jobs to those without prior experience', url: 'https://en.prothomalo.com/lifestyle/s0nj8vwh1l', checked: SALARY_CHECKED };

export const SALARY_BLOCKS: Block[] = [
  {
    id: 'top-bank-trainee',
    h2: 'টপ ব্যাংক ও NBFI: ম্যানেজমেন্ট ট্রেইনি বেতনের র‍্যাংকিং',
    p: [
      'নিচের তালিকা সাজানো হয়েছে ট্রেনিং চলাকালে ঘোষিত মাসিক বেতন অনুযায়ী। সমান হলে কনফার্মেশনের পরের বেতন ধরা হয়েছে। শুধু সেই প্রোগ্রামগুলো আছে যাদের বেতন প্রকাশ্যে জানা গেছে।',
    ],
    table: {
      head: ['অবস্থান', 'প্রতিষ্ঠান', 'প্রোগ্রাম', 'ট্রেনিং চলাকালে (মাসিক)', 'কনফার্মেশনের পর (মাসিক)'],
      rows: TRAINEE_ROWS.map((r, i) => [bn(i + 1), r.org, r.programme, tk(r.during), r.after ? tk(r.after) : 'উল্লেখ নেই']),
    },
    source: PA,
  },
  {
    id: 'how-to-read',
    h2: 'এই সংখ্যাগুলো কীভাবে পড়বেন',
    ul: [
      'সংখ্যাগুলো মাসিক মোট বেতনের ঘোষিত অঙ্ক। বোনাস, প্রভিডেন্ট ফান্ড ও অন্যান্য সুবিধা আলাদা, প্রতিটি সার্কুলারে দেখে নিন।',
      'ট্রেনিংয়ের মেয়াদ প্রতিষ্ঠানভেদে আলাদা। AB Bank-এর প্রোগ্রাম ২৪ মাসের, IPDC-র ১৮ মাসের, আর City Bank-এ এক বছর পর কনফার্মেশন।',
      'MTB-র সার্কুলারেও ৭৫,০০০ থেকে ৯৩,৫০০ টাকার একই কাঠামো আছে। পরবর্তী কোনো নিয়োগে অঙ্ক বদলাতে পারে, তাই আবেদনের আগে সর্বশেষ সার্কুলার দেখুন।',
      'এগুলো নিয়োগ বিজ্ঞপ্তি ও সংবাদে প্রকাশিত অঙ্ক। চূড়ান্ত অফার ও বেতন নিয়োগকর্তার নীতি ও আপনার ফলাফলের ওপর নির্ভর করে।',
    ],
    source: { title: 'Mutual Trust Bank Management Trainee circular (BDJobs)', url: 'https://hotjobs.bdjobs.com/jobs/mtb/mtb4.htm', checked: SALARY_CHECKED },
  },
  {
    id: 'eligibility',
    h2: 'আবেদনের আগে যোগ্যতার শর্ত',
    p: ['বেতন ভালো হলে যোগ্যতার শর্তও কড়া হয়। প্রকাশিত তথ্য অনুযায়ী কয়েকটি শর্ত:'],
    ul: [
      'MTB: ন্যূনতম CGPA ৩.২৫।',
      'IDLC: CGPA ৩.০০ প্রয়োজন।',
      'IPDC: SSC ও HSC-তে GPA ৪.৫০ প্রয়োজন।',
      'City Bank: IT ও ফিনটেক ব্যাকগ্রাউন্ডকে অগ্রাধিকার দেওয়ার কথা বলা হয়েছে।',
    ],
    source: PA,
  },
  {
    id: 'programmes-without-figures',
    h2: 'যেসব টপ প্রোগ্রামের বেতন প্রকাশিত নয়',
    p: [
      'নিচের প্রোগ্রামগুলো ফ্রেশারদের জন্য পরিচিত, কিন্তু উৎসগুলোতে বেতনের অঙ্ক দেওয়া নেই। তাই এখানে সংখ্যা দেওয়া হয়নি:',
    ],
    ul: [
      'Grameenphone: Next Business Leader (১২ মাসের প্রোগ্রাম)।',
      'Unilever Bangladesh: Unilever Future Leaders Programme (১৫ মাস)।',
      'BRAC Bank: Young Leaders Programme (১৭টি বিভাগে কাজ, শেষে Principal Officer পদে নিয়োগ)।',
      'Eastern Bank (EBL): Future Leader Programme (পারফরম্যান্স অনুযায়ী Senior বা Principal Officer)।',
      'bKash: Gen-Next Leadership Programme।',
      'BRAC: Management Trainee Programme।',
    ],
    source: PA,
  },
  {
    id: 'industry-ranges',
    h2: 'ইন্ডাস্ট্রি অনুযায়ী ফ্রেশারের আনুমানিক বেতন',
    p: [
      'নিচের রেঞ্জগুলো একটি ক্যারিয়ার ব্লগের ক্যাটাগরি-ভিত্তিক হিসাব। উৎসটি তথ্য সংগ্রহের পদ্ধতি জানায়নি, তাই এগুলোকে আনুমানিক ধরুন, কোনো নির্দিষ্ট কোম্পানির অফিশিয়াল বেতন নয়।',
    ],
    table: {
      head: ['নিয়োগকর্তার ধরন', 'ফ্রেশারের মাসিক বেতন (আনুমানিক)', 'উল্লিখিত উদাহরণ'],
      rows: [
        ['টপ MNC ম্যানেজমেন্ট ট্রেইনি', `${bn('75,000')}–${bn('130,000')} টাকা`, 'Unilever, BAT, Nestlé'],
        ['আন্তর্জাতিক ব্যাংক', `${bn('75,000')}–${bn('110,000')} টাকা`, 'Standard Chartered, HSBC'],
        ['টেলিকম ও ফিনটেক', `${bn('65,000')}–${bn('90,000')} টাকা`, 'Grameenphone, bKash, Robi'],
        ['টপ প্রাইভেট ব্যাংক', `${bn('55,000')}–${bn('83,000')} টাকা`, 'City Bank, BRAC Bank, IDCOL'],
        ['মিড-টিয়ার লোকাল কোম্পানি', `${bn('25,000')}–${bn('45,000')} টাকা`, 'ইন্ডাস্ট্রিভেদে ভিন্ন'],
        ['ছোট ফার্ম ও NGO', `${bn('10,000')}–${bn('25,000')} টাকা`, 'ইন্ডাস্ট্রিভেদে ভিন্ন'],
      ],
    },
    source: { title: 'NextJobz: Fresh Graduate Salary in Bangladesh 2026', url: 'https://blog.nextjobz.com.bd/?p=606', checked: SALARY_CHECKED },
  },
  {
    id: 'tech-self-reported',
    h2: 'টেক কোম্পানির স্ব-রিপোর্টেড বেতন',
    p: [
      'এই সংখ্যাগুলো কর্মীদের নিজেদের দেওয়া তথ্য। নমুনা ছোট এবং কেউ যাচাই করেনি, তাই শুধু ধারণা পেতে দেখুন। ব্লগের লেখকও জানিয়েছেন তথ্য পুরোপুরি নির্ভুল নাও হতে পারে।',
    ],
    table: {
      head: ['কোম্পানি ও পদ', 'অভিজ্ঞতা', 'মাসিক বেতন'],
      rows: [
        ['Grameenphone, Data Analyst', '১ বছর', tk(50000)],
        ['bKash, Engineer', '২.৫ বছর', tk(62000)],
        ['BRAC Bank, QA Engineer', '৫ বছর', `${bn('75,000')}–${bn('100,000')} টাকা`],
        ['Brain Station 23, Software Engineer II', '২ বছর', tk(70000)],
        ['Pathao, Software Engineer I', '২+ বছর', tk(85000)],
        ['Optimizely, Senior Software Engineer', '৫ বছর', tk(270000)],
      ],
    },
    source: { title: 'Tahanima Chowdhury: What Bangladeshi tech companies are paying employees in 2026 (self-reported)', url: 'https://tahanima.github.io/what-bangladeshi-tech-companies-are-paying-employees-in-2026/', checked: SALARY_CHECKED },
  },
  {
    id: 'no-public-data',
    h2: 'ফার্মা, গার্মেন্টস ও NGO: বেতনের তথ্য কোথায়',
    p: [
      'Square, Beximco Pharma, ACI, Renata, Epyllion, PRAN-RFL ও BRAC-এর মতো প্রতিষ্ঠানের জন্য নির্ভরযোগ্য প্রকাশ্য বেতনের তথ্য আমরা পাইনি। এদের সার্কুলারে সাধারণত বেতন "আলোচনা সাপেক্ষ" লেখা থাকে।',
      'অনুমান করে সংখ্যা বসানো আমাদের নীতি নয়। ইন্টারভিউয়ের আগে সার্কুলার ভালো করে পড়ুন, আর বেতন নিয়ে আলোচনায় আপনার অভিজ্ঞতা ও দক্ষতার প্রমাণ সঙ্গে রাখুন।',
    ],
  },
  {
    id: 'cv-for-trainee',
    h2: 'ট্রেইনি প্রোগ্রামের জন্য CV কেমন হবে',
    p: [
      'ব্যাংক ও MNC-র ট্রেইনি প্রোগ্রামে CV সাধারণত শিক্ষা, প্রজেক্ট, ইন্টার্নশিপ ও নেতৃত্বের অভিজ্ঞতা দেখে বিচার হয়। এক পাতায় পরিষ্কার সেকশনে লিখুন, আর সার্কুলারের শব্দগুলো (যেমন CGPA, ভাষাদক্ষতা) মিলিয়ে নিন।',
    ],
  },
];

export const SALARY_FAQ_HEADING = 'বাংলাদেশে ফ্রেশারের বেতন নিয়ে সাধারণ প্রশ্ন';
export const SALARY_FAQ: Faq[] = [
  {
    q: 'বাংলাদেশে ফ্রেশারদের শুরুর বেতন কত?',
    a: `নিয়োগকর্তার ধরনের ওপর নির্ভর করে। টপ ব্যাংক ও NBFI-র ট্রেইনি প্রোগ্রামে ঘোষিত বেতন ${tk(75000)} থেকে ${tk(80000)}। মিড-টিয়ার লোকাল কোম্পানিতে আনুমানিক ${bn('25,000')}–${bn('45,000')} টাকা (NextJobz, ১৬ এপ্রিল ২০২৬, পদ্ধতি উল্লেখ নেই)।`,
  },
  {
    q: 'ট্রেনিং শেষে বেতন কত হয়?',
    a: `প্রকাশিত তথ্য অনুযায়ী City Bank-এ ${tk(80000)} থেকে ${tk(100000)}, AB Bank-এ ${tk(75000)} থেকে ${tk(90000)} এবং MTB-তে ${tk(75000)} থেকে ${tk(93500)}।`,
  },
  {
    q: 'কোন ব্যাংকের ম্যানেজমেন্ট ট্রেইনি বেতন সবচেয়ে বেশি?',
    a: 'এই পেজে সংগৃহীত প্রকাশিত তথ্যে City Bank-এর অঙ্ক সবচেয়ে বেশি। তবে অনেক ব্যাংক বেতন প্রকাশ করে না, তাই এটি সব ব্যাংকের তুলনা নয়।',
  },
  {
    q: 'Grameenphone, Unilever বা BRAC Bank-এর ট্রেইনি বেতন এখানে নেই কেন?',
    a: 'উৎসগুলোতে তাদের প্রোগ্রামের বেতনের অঙ্ক পাওয়া যায়নি। অনুমান করে সংখ্যা না বসিয়ে আমরা শুধু প্রোগ্রামের তথ্য দিয়েছি।',
  },
  {
    q: 'ফার্মা বা গার্মেন্টসের বেতন কোথায় জানব?',
    a: 'তাদের সার্কুলারে বেতন সাধারণত আলোচনা সাপেক্ষ থাকে। নির্ভরযোগ্য ডেটা পেলে আমরা পেজে যোগ করব। আপনার অভিজ্ঞতা জানাতে চাইলে যোগাযোগ পেজ থেকে লিখুন।',
  },
  {
    q: 'এই তথ্য কতটা নির্ভরযোগ্য?',
    a: 'প্রতিটি সংখ্যার পাশে সোর্স ও যাচাইয়ের তারিখ আছে। প্রোগ্রামের বেতন নিয়োগ বিজ্ঞপ্তি ও সংবাদ থেকে নেওয়া। ইন্ডাস্ট্রি রেঞ্জ ও টেকের সংখ্যা আনুমানিক ও স্ব-রিপোর্টেড বলে স্পষ্ট লেবেল করা হয়েছে।',
  },
];

export const SALARY_LINKS_HEADING = 'চাকরির প্রস্তুতির জন্য আরও';
export const SALARY_LINKS: { href: string; text: string }[] = [
  { href: '/blog/bank-job-cv-format', text: 'ব্যাংক জবের CV ফরম্যাট' },
  { href: '/cv-format-bd', text: 'CV Format: সিভি লেখার নিয়ম' },
  { href: '/tools/cv-checker', text: 'ফ্রি CV চেকার' },
  { href: '/templates', text: 'সব CV টেমপ্লেট' },
  { href: '/services', text: 'CV লেখার সার্ভিস' },
];

export const SALARY_SOURCES: Source[] = [
  { title: PA.title, url: PA.url },
  { title: 'Mutual Trust Bank Management Trainee circular (BDJobs)', url: 'https://hotjobs.bdjobs.com/jobs/mtb/mtb4.htm' },
  { title: 'NextJobz: Fresh Graduate Salary in Bangladesh 2026', url: 'https://blog.nextjobz.com.bd/?p=606' },
  { title: 'Tahanima Chowdhury: tech pay survey 2026 (self-reported)', url: 'https://tahanima.github.io/what-bangladeshi-tech-companies-are-paying-employees-in-2026/' },
];

export const SALARY_NOTE = 'এই পেজ তথ্যগত গাইড, চাকরির অফার বা বেতনের নিশ্চয়তা নয়। আবেদনের আগে নিয়োগকর্তার সর্বশেষ সার্কুলার দেখে নিন।';
