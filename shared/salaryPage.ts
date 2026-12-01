// /top-companies-salary-bangladesh: fresher salary guide for the top banks and companies in Bangladesh.
// Only sourced figures are shown. A company with no public figure says so instead of getting an estimate.
// Used by the build (shared/salaryHtml.ts) and the React page (src/pages/SalaryPage.tsx).
import { EUROPASS_AUTHOR } from './europassPages';
import type { Block, Faq, Source } from './seoPage';

export const SALARY_PATH = '/top-companies-salary-bangladesh';
/** Day this page's content last changed. Bump by hand when the copy or a figure is edited. */
export const SALARY_UPDATED = '2026-12-01';
/** Day the outside sources below were opened and read. */
export const SALARY_CHECKED = '2026-12-01';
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
  { org: 'Prime Bank', programme: 'Management Trainee', during: 85000, after: null },
  { org: 'Mutual Trust Bank (MTB)', programme: 'MMT Programme (১ বছর)', during: 83000, after: 115500 },
  { org: 'The City Bank', programme: 'City Youth Leadership Programme', during: 80000, after: 100000 },
  { org: 'AB Bank', programme: 'MTO programme (২৪ মাস)', during: 75000, after: 90000 },
  { org: 'IDLC Finance', programme: 'Youth Leadership Programme', during: 75000, after: null },
  { org: 'IPDC Finance', programme: 'Unbounders (১৮ মাস)', during: 75000, after: null },
  { org: 'Dutch-Bangla Bank (DBBL)', programme: 'Management Trainee Officer (১ বছর)', during: 70000, after: 97483 },
  { org: 'Bengal Commercial Bank', programme: 'Management Trainee Officer (১ বছর)', during: 60000, after: null },
];


export interface Benchmark { group: string; lo: number; hi: number; examples: string }
/** Category ranges from NextJobz (no method stated), so always labelled approximate. */
export const BENCHMARKS: Benchmark[] = [
  { group: 'টপ MNC ম্যানেজমেন্ট ট্রেইনি', lo: 75000, hi: 130000, examples: 'Unilever, BAT, Nestlé' },
  { group: 'আন্তর্জাতিক ব্যাংক', lo: 75000, hi: 110000, examples: 'Standard Chartered, HSBC' },
  { group: 'টেলিকম ও ফিনটেক', lo: 65000, hi: 90000, examples: 'Grameenphone, bKash, Robi' },
  { group: 'টপ প্রাইভেট ব্যাংক', lo: 55000, hi: 83000, examples: 'City Bank, BRAC Bank' },
  { group: 'মিড-টিয়ার লোকাল কোম্পানি', lo: 25000, hi: 45000, examples: 'ইন্ডাস্ট্রিভেদে ভিন্ন' },
  { group: 'ছোট ফার্ম ও NGO', lo: 10000, hi: 25000, examples: 'ইন্ডাস্ট্রিভেদে ভিন্ন' },
];
export const rangeText = (lo: number, hi: number): string => `${bn(lo.toLocaleString('en-IN'))}–${bn(hi.toLocaleString('en-IN'))} টাকা`;

export type DataLevel = 'official' | 'self' | 'none';
export interface Company {
  id: string; name: string; industry: string; programme?: string;
  during?: number; after?: number | null; level: DataLevel; selfNote?: string;
}
export const INDUSTRIES = ['ব্যাংকিং ও NBFI', 'টেলিকম ও ফিনটেক', 'FMCG ও MNC', 'ফার্মা', 'RMG ও কনগ্লোমারেট', 'টেক', 'NGO'] as const;
const off = (id: string, name: string, programme: string, during: number, after: number | null): Company => ({ id, name, industry: 'ব্যাংকিং ও NBFI', programme, during, after, level: 'official' });
/** 27 companies. A figure appears only when a source gives it; the rest say so. */
export const COMPANIES: Company[] = [
  off('prime-bank', 'Prime Bank', 'Management Trainee', 85000, null),
  off('mtb', 'Mutual Trust Bank (MTB)', 'MMT Programme (১ বছর)', 83000, 115500),
  off('city-bank', 'The City Bank', 'City Youth Leadership Programme', 80000, 100000),
  off('ab-bank', 'AB Bank', 'MTO programme (২৪ মাস)', 75000, 90000),
  off('idlc', 'IDLC Finance', 'Youth Leadership Programme', 75000, null),
  off('ipdc', 'IPDC Finance', 'Unbounders (১৮ মাস)', 75000, null),
  off('dbbl', 'Dutch-Bangla Bank (DBBL)', 'Management Trainee Officer (১ বছর)', 70000, 97483),
  off('bengal-bank', 'Bengal Commercial Bank', 'Management Trainee Officer (১ বছর)', 60000, null),
  { id: 'brac-bank', name: 'BRAC Bank', industry: 'ব্যাংকিং ও NBFI', programme: 'Young Leaders Programme', level: 'self', selfNote: 'QA Engineer, ৫ বছর: ৭৫,০০০–১,০০,০০০ টাকা' },
  { id: 'ebl', name: 'Eastern Bank (EBL)', industry: 'ব্যাংকিং ও NBFI', programme: 'Future Leader Programme', level: 'none' },
  { id: 'grameenphone', name: 'Grameenphone', industry: 'টেলিকম ও ফিনটেক', programme: 'Next Business Leader', level: 'self', selfNote: 'Data Analyst, ১ বছর: ৫০,০০০ টাকা' },
  { id: 'robi', name: 'Robi Axiata', industry: 'টেলিকম ও ফিনটেক', programme: 'Young Talent Program', level: 'none' },
  { id: 'bkash', name: 'bKash', industry: 'টেলিকম ও ফিনটেক', programme: 'Gen-Next Leadership Programme', level: 'self', selfNote: 'Engineer, ২.৫ বছর: ৬২,০০০ টাকা' },
  { id: 'unilever', name: 'Unilever Bangladesh', industry: 'FMCG ও MNC', programme: 'Unilever Future Leaders Programme', level: 'none' },
  { id: 'bat', name: 'BAT Bangladesh', industry: 'FMCG ও MNC', programme: 'Management Trainee', level: 'none' },
  { id: 'nestle', name: 'Nestlé Bangladesh', industry: 'FMCG ও MNC', programme: 'Management Trainee', level: 'none' },
  { id: 'square', name: 'Square Pharmaceuticals', industry: 'ফার্মা', level: 'none' },
  { id: 'beximco-pharma', name: 'Beximco Pharma', industry: 'ফার্মা', level: 'none' },
  { id: 'aci', name: 'ACI Limited', industry: 'ফার্মা', level: 'none' },
  { id: 'renata', name: 'Renata', industry: 'ফার্মা', level: 'none' },
  { id: 'pran-rfl', name: 'PRAN-RFL Group', industry: 'RMG ও কনগ্লোমারেট', level: 'none' },
  { id: 'epyllion', name: 'Epyllion Group', industry: 'RMG ও কনগ্লোমারেট', level: 'none' },
  { id: 'brain-station-23', name: 'Brain Station 23', industry: 'টেক', level: 'self', selfNote: 'Software Engineer II, ২ বছর: ৭০,০০০ টাকা' },
  { id: 'pathao', name: 'Pathao', industry: 'টেক', level: 'self', selfNote: 'Software Engineer I, ২+ বছর: ৮৫,০০০ টাকা' },
  { id: 'optimizely', name: 'Optimizely Bangladesh', industry: 'টেক', level: 'self', selfNote: 'Senior Software Engineer, ৫ বছর: ২,৭০,০০০ টাকা' },
  { id: 'cefalo', name: 'Cefalo Bangladesh', industry: 'টেক', level: 'self', selfNote: 'Senior Technical Architect, ১৬ বছর: ৫,০০,০০০ টাকা' },
  { id: 'brac', name: 'BRAC', industry: 'NGO', programme: 'Management Trainee Programme', level: 'none' },
];
export const LEVEL_LABEL: Record<DataLevel, string> = { official: 'যাচাইকৃত সার্কুলার', self: 'স্ব-রিপোর্টেড', none: 'পাবলিক ডেটা নেই' };

export const SALARY_STATS: { value: string; label: string }[] = [
  { value: `${bn(60)}–${bn(85)} হাজার`, label: 'ট্রেনিং চলাকালে (ব্যাংক/NBFI)' },
  { value: `${bn(90)} হাজার–${bn(1)}.${bn(15)} লাখ`, label: 'কনফার্মেশনের পর' },
  { value: bn(COMPANIES.length), label: 'কোম্পানি তালিকায়' },
  { value: bn(TRAINEE_ROWS.length), label: 'যাচাইকৃত এন্ট্রি বেতন' },
];

export const SALARY_ANSWER =
  `২০২৬ সালে বাংলাদেশের টপ ব্যাংক ও NBFI-র ম্যানেজমেন্ট ট্রেইনি প্রোগ্রামে ট্রেনিং চলাকালে মাসিক বেতন প্রকাশিত তথ্যে ${tk(60000)} থেকে ${tk(85000)}। কনফার্মেশনের পর MTB-তে ${tk(115500)}, City Bank-এ ${tk(100000)}, Dutch-Bangla Bank-এ ${tk(97483)} ও AB Bank-এ ${tk(90000)}। বাকি ইন্ডাস্ট্রির ফ্রেশার বেতন ধরনভেদে অনেক কম হতে পারে। কোম্পানির নিজস্ব তথ্য না থাকলে আমরা অনুমান বসাইনি।`;

const PA = { title: 'Prothom Alo English: 11 organisations offer jobs to those without prior experience', url: 'https://en.prothomalo.com/lifestyle/s0nj8vwh1l', checked: SALARY_CHECKED };

export const SALARY_BLOCKS: Block[] = [
  {
    id: 'top-bank-trainee',
    h2: 'টপ ব্যাংক ও NBFI: ম্যানেজমেন্ট ট্রেইনি বেতনের র‍্যাংকিং',
    p: [
      'নিচের তালিকা সাজানো হয়েছে ট্রেনিং চলাকালে ঘোষিত মাসিক বেতন অনুযায়ী। সমান হলে কনফার্মেশনের পরের বেতন ধরা হয়েছে। শুধু সেই প্রোগ্রামগুলো আছে যাদের বেতন প্রকাশ্যে জানা গেছে। City Bank, AB Bank, IDLC ও IPDC-র অঙ্ক Prothom Alo-র এপ্রিল ২০২৬ প্রতিবেদন থেকে। MTB, Prime Bank, Dutch-Bangla Bank ও Bengal Commercial Bank-এর অঙ্ক ২০২৬ সালের নিয়োগ বিজ্ঞপ্তি থেকে, যা নিচের সোর্সে আছে।',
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
      'MTB-র আগের সার্কুলারে ছিল ৭৫,০০০ থেকে ৯৩,৫০০ টাকা, ২০২৬ সালের অক্টোবরের সার্কুলারে এসেছে ৮৩,০০০ থেকে ১,১৫,৫০০ টাকা। অর্থাৎ এক বছরেই অঙ্ক বদলায়, তাই আবেদনের আগে সর্বশেষ সার্কুলার দেখুন।',
      'Prime Bank, Dutch-Bangla Bank ও Bengal Commercial Bank-এর অঙ্ক ২০২৬ সালের নিয়োগ বিজ্ঞপ্তি থেকে নেওয়া। Prime Bank ও Bengal Commercial Bank-এর কনফার্মেশনের পরের বেতন আমরা এখানে দিইনি, কারণ তা এক সোর্সে মেলেনি।',
      'এগুলো নিয়োগ বিজ্ঞপ্তি ও সংবাদে প্রকাশিত অঙ্ক। চূড়ান্ত অফার ও বেতন নিয়োগকর্তার নীতি ও আপনার ফলাফলের ওপর নির্ভর করে।',
    ],
    source: { title: 'MTB Management Trainee (MMT) circular, Oct 2026 (TheCVGuy, citing BDJobs)', url: 'https://thecvguy.net/bank-jobs/mutual-trust-bank-management-trainee-mmt-program-2026/', checked: SALARY_CHECKED },
  },
  {
    id: 'eligibility',
    h2: 'আবেদনের আগে যোগ্যতার শর্ত',
    p: ['বেতন ভালো হলে যোগ্যতার শর্তও কড়া হয়। প্রকাশিত তথ্য অনুযায়ী কয়েকটি শর্ত:'],
    ul: [
      'MTB (২০২৬ সার্কুলার): ন্যূনতম CGPA ৩.০০, SSC ও HSC-তে GPA ৪.০০ বা তার বেশি।',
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
      rows: BENCHMARKS.map((x) => [x.group, rangeText(x.lo, x.hi), x.examples]),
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
    a: `প্রকাশিত তথ্য অনুযায়ী City Bank-এ ${tk(80000)} থেকে ${tk(100000)}, AB Bank-এ ${tk(75000)} থেকে ${tk(90000)} এবং MTB-তে ${tk(83000)} থেকে ${tk(115500)}, Dutch-Bangla Bank-এ ${tk(70000)} থেকে ${tk(97483)}।`,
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
  { href: '/guides/bank-job-cv-format', text: 'ব্যাংক জবের সিভি ফরম্যাট' },
  { href: '/cv-format-bd', text: 'CV Format: সিভি লেখার নিয়ম' },
  { href: '/tools/cv-checker', text: 'ফ্রি CV চেকার' },
  { href: '/templates', text: 'সব CV টেমপ্লেট' },
  { href: '/services', text: 'CV লেখার সার্ভিস' },
];

export const SALARY_SOURCES: Source[] = [
  { title: PA.title, url: PA.url },
  { title: 'MTB Management Trainee (MMT) circular, Oct 2026 (TheCVGuy, citing BDJobs)', url: 'https://thecvguy.net/bank-jobs/mutual-trust-bank-management-trainee-mmt-program-2026/' },
  { title: 'TheCVGuy: Bank MTO jobs 2026, every circular compared (Dutch-Bangla Bank, Bengal Commercial Bank, Prime Bank)', url: 'https://thecvguy.net/career-tips/bank-mto-jobs-bangladesh/' },
  { title: 'ITV Bangladesh: Prime Bank management trainee, Tk 85,000 (circular deadline 26 March)', url: 'https://www.itvbd.com/jobs/circular/260726/%E0%A7%AE%E0%A7%AB-%E0%A6%B9%E0%A6%BE%E0%A6%9C%E0%A6%BE%E0%A6%B0-%E0%A6%9F%E0%A6%BE%E0%A6%95%E0%A6%BE-%E0%A6%AC%E0%A7%87%E0%A6%A4%E0%A6%A8%E0%A7%87-%E0%A6%AA%E0%A7%8D%E0%A6%B0%E0%A6%BE%E0%A6%87%E0%A6%AE-%E0%A6%AC%E0%A7%8D%E0%A6%AF%E0%A6%BE%E0%A6%82%E0%A6%95%E0%A7%87-%E0%A6%9A%E0%A6%BE%E0%A6%95%E0%A6%B0%E0%A6%BF-%E0%A6%86%E0%A6%AC%E0%A7%87%E0%A6%A6%E0%A6%A8' },
  { title: 'NextJobz: Fresh Graduate Salary in Bangladesh 2026', url: 'https://blog.nextjobz.com.bd/?p=606' },
  { title: 'Tahanima Chowdhury: tech pay survey 2026 (self-reported)', url: 'https://tahanima.github.io/what-bangladeshi-tech-companies-are-paying-employees-in-2026/' },
];

export const SALARY_NOTE = 'এই পেজ তথ্যগত গাইড, চাকরির অফার বা বেতনের নিশ্চয়তা নয়। আবেদনের আগে নিয়োগকর্তার সর্বশেষ সার্কুলার দেখে নিন।';
