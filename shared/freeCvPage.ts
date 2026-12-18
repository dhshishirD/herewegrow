// /free-cv-template: free CV downloads (Word, PDF, image). The files live in public/free-cv/: HWG's own designed and
// simple one-column Word CVs (sample data only), prepared by scripts/free-cv/. Used by the build (shared/freeCvHtml.ts) and src/pages/FreeCvPage.tsx.
import { EUROPASS_AUTHOR } from './europassPages';
import type { Block, Faq } from './seoPage';

export const FREE_CV_PATH = '/free-cv-template';
/** Day the copy or files last changed. Bump by hand (set it to the go-live day). */
export const FREE_CV_UPDATED = '2026-12-01';
export const FREE_CV_AUTHOR = EUROPASS_AUTHOR;

export type FreeCvGroupId = 'fresher-cv' | 'job-cv' | 'simple-cv';

export const FREE_CV_GROUPS: { id: FreeCvGroupId; h2: string; nav: string; intro: string }[] = [
  { id: 'fresher-cv', nav: 'ফ্রেশার ও স্টুডেন্ট', h2: 'Fresher CV format: ফ্রেশার ও স্টুডেন্টদের জন্য', intro: 'প্রথম চাকরি, ইন্টার্নশিপ বা উচ্চশিক্ষার আবেদনের জন্য। অভিজ্ঞতা কম হলে পড়াশোনা, প্রজেক্ট ও দক্ষতা সামনে আনুন।' },
  { id: 'job-cv', nav: 'চাকরি অনুযায়ী', h2: 'চাকরি অনুযায়ী CV template (Word ও PDF)', intro: 'যে পদে আবেদন করবেন, সেই পেশার নমুনাটি নিন। প্রতিটিতে ছবি বসানোর জায়গা আছে।' },
  { id: 'simple-cv', nav: 'Simple CV', h2: 'Simple CV format: ছবি ছাড়া এক কলামের সাদামাটা সিভি', intro: 'রঙ, ছবি বা পেছনের নকশা নেই। এক কলামের লেখা, তাই Word বা Google Docs-এ এডিট করা সহজ এবং অনলাইন পোর্টাল বা ATS-এর জন্য রঙিন ডিজাইনের চেয়ে বেশি উপযোগী। কোনো সিভি সব সফটওয়্যারে ঠিকমতো পড়া যাবে, এমন নিশ্চয়তা নেই।' },
];

export interface FreeCvFormat {
  slug: string;
  group: FreeCvGroupId;
  name: string;
  bn: string;
  pages: number;
  /** The made-up name printed in the sample. */
  sample: string;
  bestFor: string;
  /** Image description; also used as the picture's name in search data. */
  alt: string;
}

export const FREE_CV_FORMATS: FreeCvFormat[] = [
  { slug: 'fresher-cv-format', group: 'fresher-cv', name: 'CV format for freshers', bn: 'ফ্রেশারদের সিভি ফরম্যাট', pages: 1, sample: 'Farhana Akter', bestFor: 'অভিজ্ঞতা ছাড়া প্রথম চাকরি। পড়াশোনার যাত্রা, ইন্টার্নশিপ ও প্রজেক্ট চোখে পড়ে।', alt: 'CV format for freshers in Word with education timeline and photo, blue design' },
  { slug: 'it-fresher-cv-template', group: 'fresher-cv', name: 'IT fresher CV template', bn: 'আইটি ফ্রেশারের সিভি', pages: 1, sample: 'Rafiul Islam', bestFor: 'সফটওয়্যার ও আইটির শুরুর পদ। প্রজেক্ট, কোড স্কিল ও GitHub-এর জায়গা আছে।', alt: 'Free IT fresher CV template in Word with projects and skills, dark code design' },
  { slug: 'higher-study-cv-format', group: 'fresher-cv', name: 'CV for higher study', bn: 'উচ্চশিক্ষা ও স্কলারশিপের সিভি', pages: 1, sample: 'Ayesha Siddika', bestFor: 'মাস্টার্স, স্কলারশিপ ও রিসার্চ পদের আবেদন। রিসার্চ, পাবলিকেশন ও টেস্ট স্কোরের জায়গা আছে।', alt: 'CV format for higher study and scholarship with research and test scores, maroon design' },
  { slug: 'bank-job-cv-format', group: 'job-cv', name: 'Bank job CV format', bn: 'ব্যাংক চাকরির সিভি ফরম্যাট', pages: 1, sample: 'Nusrat Jahan', bestFor: 'ব্যাংকিং পেশা। ক্যারিয়ারের ধাপ, ক্রেডিট অভিজ্ঞতা ও সার্টিফিকেশনের জায়গা আছে।', alt: 'Bank job CV format in Word with career steps and photo, navy design' },
  { slug: 'teacher-cv-format', group: 'job-cv', name: 'Teacher CV format', bn: 'শিক্ষকের সিভি ফরম্যাট', pages: 1, sample: 'Sumaiya Rahman', bestFor: 'স্কুল, কলেজ বা কোচিংয়ে শিক্ষকতার আবেদন।', alt: 'Teacher CV format in Word with a green chalkboard header and photo' },
  { slug: 'accountant-cv-format', group: 'job-cv', name: 'Accountant CV format', bn: 'অ্যাকাউন্ট্যান্ট সিভি ফরম্যাট', pages: 1, sample: 'Mahbub Alam', bestFor: 'অ্যাকাউন্টস ও ফাইন্যান্সের পদ। সফটওয়্যার দক্ষতা ও মূল সংখ্যা উপরে থাকে।', alt: 'Accountant CV format in Word with spreadsheet style header and photo' },
  { slug: 'sales-marketing-cv-format', group: 'job-cv', name: 'Sales and marketing CV', bn: 'সেলস ও মার্কেটিং সিভি', pages: 1, sample: 'Imran Hossain', bestFor: 'সেলস ও মার্কেটিং। টার্গেট ও অর্জনের সংখ্যা সবার আগে চোখে পড়ে।', alt: 'Sales and marketing CV template in Word with results panel, black and orange' },
  { slug: 'ngo-job-cv-format', group: 'job-cv', name: 'NGO job CV format', bn: 'এনজিও চাকরির সিভি ফরম্যাট', pages: 1, sample: 'Shamima Nasrin', bestFor: 'এনজিও ও ডেভেলপমেন্ট খাত। প্রজেক্ট, কর্মএলাকা ও রিপোর্টিং অভিজ্ঞতার জায়গা আছে।', alt: 'NGO job CV format in Word with green side panel and photo' },
  { slug: 'office-admin-cv-format', group: 'job-cv', name: 'Office admin CV format', bn: 'অফিস ও ডেটা এন্ট্রি সিভি', pages: 1, sample: 'Rakibul Hasan', bestFor: 'অফিস অ্যাডমিন, কম্পিউটার অপারেটর ও ডেটা এন্ট্রির পদ।', alt: 'Office admin and data entry CV format in Word with photo, teal design' },
  { slug: 'nurse-cv-format', group: 'job-cv', name: 'Nurse CV format', bn: 'নার্স সিভি ফরম্যাট', pages: 1, sample: 'Nasrin Sultana', bestFor: 'হাসপাতাল ও ক্লিনিকের নার্সিং পদ। রেজিস্ট্রেশনের আলাদা ঘর আছে।', alt: 'Nurse CV format in Word with registration box and photo' },
  { slug: 'doctor-cv-format', group: 'job-cv', name: 'Doctor CV format', bn: 'ডাক্তারের সিভি ফরম্যাট', pages: 1, sample: 'Dr. Sabrina Karim', bestFor: 'মেডিকেল অফিসার ও রেসিডেন্ট পদ। BMDC নিবন্ধন, ক্লিনিক্যাল অভিজ্ঞতা ও পাবলিকেশনের জায়গা আছে।', alt: 'Doctor CV format in Word for MBBS medical officer with photo, blue design' },
  { slug: 'civil-engineer-cv-format', group: 'job-cv', name: 'Civil engineer CV format', bn: 'সিভিল ইঞ্জিনিয়ারের সিভি', pages: 1, sample: 'Arif Rahman', bestFor: 'সাইট ও স্ট্রাকচার ইঞ্জিনিয়ার পদ। প্রজেক্ট, সফটওয়্যার ও সদস্যপদের জায়গা আছে।', alt: 'Civil engineer CV format in Word with project highlights and photo, navy design' },
  { slug: 'driver-cv-format', group: 'job-cv', name: 'Driver CV format', bn: 'ড্রাইভিং চাকরির সিভি ফরম্যাট', pages: 1, sample: 'Jahangir Alam', bestFor: 'কোম্পানি বা ব্যক্তিগত গাড়ি, মাইক্রোবাস ও ট্রাক চালকের চাকরি। লাইসেন্সের ধরন ও অভিজ্ঞতা উপরে থাকে।', alt: 'Driver CV format in Word with driving licence and experience, dark road design' },
  { slug: 'gulf-job-cv-format', group: 'job-cv', name: 'Gulf job CV format', bn: 'গালফ জবের সিভি ফরম্যাট', pages: 1, sample: 'Mohammad Shahin Alam', bestFor: 'বিদেশে টেকনিক্যাল চাকরি। পাসপোর্টের মেয়াদ, ভিসা ও যোগদানের সময় উপরে থাকে।', alt: 'Gulf job CV format in Word with passport and visa details and photo' },
  { slug: 'simple-fresher-cv-format', group: 'simple-cv', name: 'Simple CV format for freshers', bn: 'ফ্রেশারদের সাধারণ সিভি', pages: 1, sample: 'Farhana Akter', bestFor: 'অনলাইন পোর্টাল ও সাদামাটা ফরম্যাট চাওয়া আবেদন। অবজেক্টিভ, পড়াশোনা, ইন্টার্নশিপ ও প্রজেক্ট আছে।', alt: 'Simple CV format for freshers in Word, one column without photo' },
  { slug: 'simple-office-cv-format', group: 'simple-cv', name: 'Simple job CV format', bn: 'চাকরির সাধারণ সিভি ফরম্যাট', pages: 1, sample: 'Rakibul Hasan', bestFor: 'কয়েক বছরের অভিজ্ঞতা আছে এমন আবেদনকারী। অফিস ও ডেটা এন্ট্রির নমুনা লেখা, অন্য পদেও বদলে নেওয়া যায়।', alt: 'Simple job CV format in Word with experience, plain one page office CV' },
];

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export function freeCvFiles(f: FreeCvFormat) {
  const base = `/free-cv/${f.slug}`;
  return {
    docx: `${base}.docx`,
    pdf: `${base}.pdf`,
    images: range(f.pages).map((n) => `${base}-page-${n}.png`),
    previews: range(f.pages).map((n) => `${base}-page-${n}.webp`),
  };
}

const bn = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const N = bn(FREE_CV_FORMATS.length);

export const FREE_CV_PAGE = {
  title: 'সিভি ফরম্যাট ডাউনলোড PDF & Word (১৬টি ফ্রি চাকরির CV Template)',
  description: `${FREE_CV_FORMATS.length}টি ফ্রি চাকরির সিভি ফরমেট ডাউনলোড করুন (Word, PDF ও Image): ফ্রেশার, ব্যাংক, এনজিও, শিক্ষক, ড্রাইভার ও Simple CV। লগইন ছাড়াই ফ্রি ডাউনলোড।`,
  h1: 'Free CV Template Download: সিভি ফরম্যাট ডাউনলোড (Word, PDF ও Image)',
  answer: `নিচের ${N}টি CV template ফ্রি ডাউনলোড করুন: ছবিসহ রঙিন ডিজাইন এবং ছবি ছাড়া Simple CV। প্রতিটি পাবেন Word (DOCX), PDF ও ছবি (PNG) হিসেবে। CV format free download করতে লগইন বা পেমেন্ট লাগে না। নিজের তথ্য বসাতে Word ফাইলটি নিন।`,
  jumpHeading: 'কোন CV format আপনার জন্য?',
  note: 'নমুনার সব নাম, সংখ্যা ও অর্জন কাল্পনিক উদাহরণ। নিজের সত্য তথ্য বসান। বিজ্ঞপ্তিতে আলাদা নিয়ম থাকলে সেটিই মানুন।',
  license: 'নিজের চাকরি, ইন্টার্নশিপ বা ভর্তির আবেদনে এই টেমপ্লেটগুলো ফ্রি ব্যবহার ও এডিট করতে পারবেন। টেমপ্লেট বিক্রি করা বা নিজের নামে আবার প্রকাশ করা যাবে না।',
  faqHeading: 'ফ্রি CV template নিয়ে প্রশ্ন',
} as const;

export const FREE_CV_LABELS = { docx: 'Word (DOCX)', pdf: 'PDF', image: 'Image (PNG)' } as const;
export const imageLabel = (pages: number, i: number) => (pages > 1 ? `ছবি ${bn(i + 1)} (PNG)` : FREE_CV_LABELS.image);
export const pagesLabel = (pages: number) => `${bn(pages)} পৃষ্ঠা · A4`;

export const FREE_CV_BLOCKS: Block[] = [
  {
    id: 'which-file',
    h2: 'Word, PDF নাকি Image: কোনটি ডাউনলোড করবেন',
    table: {
      head: ['ফাইল', 'কখন নেবেন', 'এডিট করা যায়?'],
      rows: [
        ['Word (DOCX)', 'নিজের তথ্য বসিয়ে সিভি বানাতে', 'হ্যাঁ'],
        ['PDF', 'লেআউট দেখতে, বা প্রিন্ট করে হাতে খসড়া করতে', 'সরাসরি নয়'],
        ['Image (PNG)', 'ফোনে ডিজাইনটি সেভ করে দেখতে বা কাউকে দেখাতে', 'না'],
      ],
    },
    p: ['এখানকার PDF ও ছবিতে নমুনা লেখা আছে, তাই এগুলো আবেদনে পাঠাবেন না। Word ফাইল এডিট করে নিজের PDF বানিয়ে পাঠান।'],
  },
  {
    id: 'edit-word',
    h2: 'CV format Word ফাইল কীভাবে এডিট করবেন',
    ol: [
      'পছন্দের ফরম্যাটের "Word (DOCX)" বোতামে চাপ দিন।',
      'ফাইলটি Microsoft Word-এ খুলুন। হলুদ বার দেখালে "Enable Editing" চাপুন।',
      'নমুনা নাম, ফোন, ইমেইল ও [বন্ধনীর] লেখা বদলে নিজের তথ্য লিখুন। উপরের বড় সংখ্যাগুলোও উদাহরণ: নিজের সত্য সংখ্যা দিন, না থাকলে মুছে দিন।',
      'ছবি বদলাতে ছবির উপর রাইট-ক্লিক করে "Change Picture" বেছে নিন।',
      'পৃষ্ঠা, বানান ও তারিখ মিলিয়ে দেখুন।',
      '"Save As" থেকে PDF বেছে সেভ করুন। ফাইলের নাম দিন যেমন Your-Name-CV.pdf।',
    ],
  },
  {
    id: 'simple-or-design',
    h2: 'Simple CV নাকি ছবিসহ ডিজাইন CV: কোনটি নেবেন',
    table: {
      head: ['আপনার অবস্থা', 'কোনটি নিন'],
      rows: [
        ['অনলাইন পোর্টালে আপলোড করবেন', 'Simple CV'],
        ['বিজ্ঞপ্তিতে ছবিসহ সিভি চেয়েছে', 'ছবিসহ ডিজাইন, অথবা Simple CV-তে ছবি যোগ করুন'],
        ['ইমেইলে বা হাতে সিভি দেবেন', 'দুটোই চলে; পদের সাথে মানানসইটি নিন'],
        ['ফোনে এডিট করবেন', 'Simple CV (লেআউট কম সরে)'],
      ],
    },
    p: ['বিজ্ঞপ্তিতে নির্দিষ্ট ফরম্যাট দেওয়া থাকলে সেটিই ব্যবহার করুন।'],
  },
  {
    id: 'phone-docs',
    h2: 'মোবাইল ও Google Docs-এ ব্যবহার',
    p: [
      'ফোনে Word অ্যাপ বা Google Docs দিয়ে DOCX ফাইল খোলা যায়। Google Docs-এ খুলতে ফাইলটি Google Drive-এ আপলোড করে "Open with Google Docs" বেছে নিন।',
      'অ্যাপ বদলালে ফন্ট বা টেবিল কিছুটা সরে যেতে পারে, বিশেষ করে রঙিন ডিজাইনে। কম্পিউটারের Microsoft Word-এ এডিট করা সবচেয়ে নিরাপদ। PDF পাঠানোর আগে প্রতিটি পৃষ্ঠা খুলে দেখুন।',
    ],
  },
  {
    id: 'checklist',
    h2: 'পাঠানোর আগে ৬টি চেক',
    ul: [
      'নমুনা নাম, সংখ্যা, [বন্ধনী], XX বা example.com কিছুই বাকি নেই।',
      'ফোন নম্বর ও ইমেইল সঠিক।',
      'চাকরির বিজ্ঞপ্তিতে যে তথ্য, ছবি বা ফাইলের ধরন চেয়েছে, তা দেওয়া হয়েছে।',
      'ব্যক্তিগত তথ্য শুধু যতটুকু দরকার ততটুকু দিয়েছেন। NID বা ধর্মের ঘর বিজ্ঞপ্তিতে না চাইলে মুছে দিন।',
      'যে দক্ষতা বা অর্জন লিখেছেন, ইন্টারভিউতে ব্যাখ্যা করতে পারবেন।',
      'শেষ ফাইলটি PDF এবং নামটি পরিষ্কার।',
    ],
  },
];

export const FREE_CV_FAQ: Faq[] = [
  { q: 'CV template free download করতে কি টাকা বা অ্যাকাউন্ট লাগে?', a: `না। এই পেজের ${N}টি ফরম্যাটের Word, PDF ও ছবি সরাসরি ডাউনলোড হয়।` },
  { q: 'Free CV template Word ফাইল কি এডিট করা যায়?', a: 'হ্যাঁ। DOCX ফাইলের লেখা Word-এ বদলানো যায়, ছবিও বদলানো যায়। পেছনের রঙিন নকশাটি একটি ছবি, তাই সেটির রঙ Word থেকে আলাদা করে বদলানো যায় না।' },
  { q: 'Download cv format in word করলে ফাইল কোথায় যায়?', a: 'সাধারণত ফোন বা কম্পিউটারের Downloads ফোল্ডারে। ফোনে না পেলে ব্রাউজারের Downloads তালিকা দেখুন।' },
  { q: 'কোন CV format ফ্রেশারের জন্য ভালো?', a: 'অভিজ্ঞতা না থাকলে "CV format for freshers" বা "Simple CV format for freshers" নিন। আইটির পদে "IT fresher CV template" বেশি মানানসই।' },
  { q: 'এই ডিজাইনগুলো কি অনলাইন পোর্টাল বা ATS-এর জন্য ভালো?', a: 'রঙিন ডিজাইনগুলো ইমেইলে বা হাতে দেওয়ার জন্য ভালো। অনেক অনলাইন সফটওয়্যার রঙিন, একাধিক কলামের সিভি ঠিকমতো পড়তে পারে না। পোর্টালের জন্য এই পেজের Simple CV (এক কলাম) অথবা আমাদের সিভি বিল্ডারের ATS লেআউট নিন।' },
  { q: 'Two page CV template Word লাগলে কী করবেন?', a: 'এখানকার সব ফরম্যাট এক পৃষ্ঠার। অভিজ্ঞতা বেশি হলে Simple CV-এর Word ফাইলে লেখা যোগ করুন, দ্বিতীয় পৃষ্ঠা নিজে থেকেই তৈরি হবে। রঙিন ডিজাইনগুলোর পেছনের নকশা এক পৃষ্ঠার জন্য বানানো, তাই দুই পৃষ্ঠার জন্য ভালো নয়।' },
];

export const FREE_CV_LINKS_HEADING = 'আরও সিভি ফরম্যাট ও টুল';
export const FREE_CV_LINKS: { href: string; text: string }[] = [
  { href: '/cv-format-bd', text: 'CV format Bangladesh: সিভি লেখার নিয়ম ও সেকশনের ক্রম' },
  { href: '/builder', text: 'ফ্রি সিভি বিল্ডার: অনলাইনে সিভি বানান' },
  { href: '/templates', text: 'আরও Word CV ডিজাইন দেখুন (পেইড)' },
  { href: '/europass-cv', text: 'Europass-ধাঁচের CV' },
  { href: '/templates/category/marriage-biodata', text: 'বিয়ের বায়োডাটা ডিজাইন' },
  { href: '/cover-letter', text: 'Cover letter লেখার নিয়ম ও নমুনা' },
  { href: '/tools/cv-checker', text: 'ফ্রি সিভি চেকার' },
];

// The download box under blog posts. A post about one job points at that format; other CV posts point at the full list.
const BLOG_ANCHORS: Record<string, string> = {
  'bank-job-cv-format': 'bank-job-cv-format',
  'ngo-job-cv': 'ngo-job-cv-format',
  'it-fresher-cv': 'it-fresher-cv-template',
  'fresher-cv-niyom': 'fresher-cv',
  'career-objective-for-freshers': 'fresher-cv',
  'driver-cv-lekhar-niyom': 'driver-cv-format',
  'ats-friendly-cv': 'simple-cv',
  'mobile-e-cv-banano': 'simple-cv',
  'google-docs-cv': 'simple-cv',
};

/** Contextual callout overrides for blog posts that match a dedicated landing page better than /free-cv-template. */
const BLOG_CALLOUT_OVERRIDES: Record<string, { href: string; text: string }> = {
  'marriage-biodata-example': { href: '/biodata', text: 'বিয়ের বায়োডাটা মেকার: ১০টি ডিজাইন থেকে অনলাইনে বায়োডাটা বানান' },
  'muslim-marriage-biodata': { href: '/biodata', text: 'বিয়ের বায়োডাটা মেকার: ১০টি ডিজাইন থেকে অনলাইনে বায়োডাটা বানান' },
  'biodata-format': { href: '/biodata', text: 'বিয়ের বায়োডাটা মেকার: ১০টি ডিজাইন থেকে অনলাইনে বায়োডাটা বানান' },
  'cv-vs-resume-vs-biodata': { href: '/biodata', text: 'বিয়ের বায়োডাটা মেকার: ১০টি ডিজাইন থেকে অনলাইনে বায়োডাটা বানান' },
  'european-cv-format': { href: '/europass-cv-template-word', text: 'ইউরোপাস-স্টাইল সিভি ফরম্যাট ও এডিটেবল Word টেমপ্লেট দেখুন' },
  'create-europass-cv-online': { href: '/europass-cv-template-word', text: 'ইউরোপাস-স্টাইল সিভি ফরম্যাট ও এডিটেবল Word টেমপ্লেট দেখুন' },
  'motivation-letter-scholarship': { href: '/scholarship-cv', text: 'স্কলারশিপ সিভি ফরম্যাট, নমুনা ও ফ্রি বিল্ডার দেখুন' },
  'curriculum-vitae-format': { href: '/academic-cv', text: 'একাডেমিক সিভি ফরম্যাট, নমুনা ও ফ্রি বিল্ডার দেখুন' },
  'word-cv-vs-online-cv-builder': { href: '/pro', text: 'HereWeGrow Pro: মার্কছাড়া PDF ও Word ডাউনলোড এবং প্রিমিয়াম ডিজাইন' },
  'free-cv-maker-bachar-niyom': { href: '/pro', text: 'HereWeGrow Pro: মার্কছাড়া PDF ও Word ডাউনলোড এবং প্রিমিয়াম ডিজাইন' },
  'no-call-after-apply': { href: '/services', text: 'ইন্টারভিউ ডাক পাচ্ছেন না? বিশেষজ্ঞকে দিয়ে সিভি রিভিউ বা রাইটিং করান' },
};

const BLOG_WITHOUT_BOX = ['photo-signature-size'];

export function freeCvCallout(slug: string): { href: string; text: string } | null {
  if (BLOG_WITHOUT_BOX.includes(slug)) return null;
  if (BLOG_CALLOUT_OVERRIDES[slug]) return BLOG_CALLOUT_OVERRIDES[slug];
  const anchor = BLOG_ANCHORS[slug];
  return { href: anchor ? `${FREE_CV_PATH}#${anchor}` : FREE_CV_PATH, text: `ফ্রি CV template ডাউনলোড করুন: ${N}টি ফরম্যাট, Word, PDF ও Image` };
}
