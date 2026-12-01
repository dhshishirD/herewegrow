// /free-cv-template: free CV downloads (Word, PDF, image). The files live in public/free-cv/: ten of HWG's own designed
// Word CVs (sample data only), prepared by scripts/free-cv/. Used by the build (shared/freeCvHtml.ts) and src/pages/FreeCvPage.tsx.
import { EUROPASS_AUTHOR } from './europassPages';
import type { Block, Faq } from './seoPage';

export const FREE_CV_PATH = '/free-cv-template';
/** Day the copy or files last changed. Bump by hand (set it to the go-live day). */
export const FREE_CV_UPDATED = '2026-12-01';
export const FREE_CV_AUTHOR = EUROPASS_AUTHOR;

export interface FreeCvFormat {
  slug: string;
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
  { slug: 'fresher-cv-format', name: 'CV format for freshers', bn: 'ফ্রেশারদের সিভি ফরম্যাট', pages: 1, sample: 'Farhana Akter', bestFor: 'অভিজ্ঞতা ছাড়া প্রথম চাকরি। পড়াশোনার যাত্রা, ইন্টার্নশিপ ও প্রজেক্ট চোখে পড়ে।', alt: 'CV format for freshers in Word with education timeline and photo, blue design' },
  { slug: 'bank-job-cv-format', name: 'Bank job CV format', bn: 'ব্যাংক চাকরির সিভি ফরম্যাট', pages: 1, sample: 'Nusrat Jahan', bestFor: 'ব্যাংকিং পেশা। ক্যারিয়ারের ধাপ, ক্রেডিট অভিজ্ঞতা ও সার্টিফিকেশনের জায়গা আছে।', alt: 'Bank job CV format in Word with career steps and photo, navy design' },
  { slug: 'teacher-cv-format', name: 'Teacher CV format', bn: 'শিক্ষকের সিভি ফরম্যাট', pages: 1, sample: 'Sumaiya Rahman', bestFor: 'স্কুল, কলেজ বা কোচিংয়ে শিক্ষকতার আবেদন।', alt: 'Teacher CV format in Word with a green chalkboard header and photo' },
  { slug: 'it-fresher-cv-template', name: 'IT fresher CV template', bn: 'আইটি ফ্রেশারের সিভি', pages: 1, sample: 'Rafiul Islam', bestFor: 'সফটওয়্যার ও আইটির শুরুর পদ। প্রজেক্ট, কোড স্কিল ও GitHub-এর জায়গা আছে।', alt: 'Free IT fresher CV template in Word with projects and skills, dark code design' },
  { slug: 'accountant-cv-format', name: 'Accountant CV format', bn: 'অ্যাকাউন্ট্যান্ট সিভি ফরম্যাট', pages: 1, sample: 'Mahbub Alam', bestFor: 'অ্যাকাউন্টস ও ফাইন্যান্সের পদ। সফটওয়্যার দক্ষতা ও মূল সংখ্যা উপরে থাকে।', alt: 'Accountant CV format in Word with spreadsheet style header and photo' },
  { slug: 'sales-marketing-cv-format', name: 'Sales and marketing CV', bn: 'সেলস ও মার্কেটিং সিভি', pages: 1, sample: 'Imran Hossain', bestFor: 'সেলস ও মার্কেটিং। টার্গেট ও অর্জনের সংখ্যা সবার আগে চোখে পড়ে।', alt: 'Sales and marketing CV template in Word with results panel, black and orange' },
  { slug: 'ngo-job-cv-format', name: 'NGO job CV format', bn: 'এনজিও চাকরির সিভি ফরম্যাট', pages: 1, sample: 'Shamima Nasrin', bestFor: 'এনজিও ও ডেভেলপমেন্ট খাত। প্রজেক্ট, কর্মএলাকা ও রিপোর্টিং অভিজ্ঞতার জায়গা আছে।', alt: 'NGO job CV format in Word with green side panel and photo' },
  { slug: 'office-admin-cv-format', name: 'Office admin CV format', bn: 'অফিস ও ডেটা এন্ট্রি সিভি', pages: 1, sample: 'Rakibul Hasan', bestFor: 'অফিস অ্যাডমিন, কম্পিউটার অপারেটর ও ডেটা এন্ট্রির পদ।', alt: 'Office admin and data entry CV format in Word with photo, teal design' },
  { slug: 'nurse-cv-format', name: 'Nurse CV format', bn: 'নার্স সিভি ফরম্যাট', pages: 1, sample: 'Nasrin Sultana', bestFor: 'হাসপাতাল ও ক্লিনিকের নার্সিং পদ। রেজিস্ট্রেশনের আলাদা ঘর আছে।', alt: 'Nurse CV format in Word with registration box and photo' },
  { slug: 'gulf-job-cv-format', name: 'Gulf job CV format', bn: 'গালফ জবের সিভি ফরম্যাট', pages: 1, sample: 'Mohammad Shahin Alam', bestFor: 'বিদেশে টেকনিক্যাল চাকরি। পাসপোর্টের মেয়াদ, ভিসা ও যোগদানের সময় উপরে থাকে।', alt: 'Gulf job CV format in Word with passport and visa details and photo' },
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
  title: 'Free CV Template Download: Word, PDF & Image | HWG',
  description: `${FREE_CV_FORMATS.length} free CV templates to download in Word, PDF or image: fresher, bank job, teacher, IT, accountant and more. No login. ফ্রি সিভি ফরম্যাট ডাউনলোড করুন।`,
  h1: 'Free CV Template Download: Word, PDF ও Image ফরম্যাট',
  answer: `নিচের ${N}টি CV template ফ্রি ডাউনলোড করুন। ছবি বসানোর জায়গাসহ রঙিন ডিজাইন, প্রতিটি পাবেন Word (DOCX), PDF ও ছবি (PNG) হিসেবে। Free CV format download করতে লগইন বা পেমেন্ট লাগে না। নিজের তথ্য বসাতে Word ফাইলটি নিন।`,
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
  { q: 'কোন CV format ফ্রেশারের জন্য ভালো?', a: 'অভিজ্ঞতা না থাকলে "CV format for freshers" নিন। আইটির পদে "IT fresher CV template" বেশি মানানসই।' },
  { q: 'এই ডিজাইনগুলো কি অনলাইন পোর্টাল বা ATS-এর জন্য ভালো?', a: 'এগুলো ইমেইলে বা হাতে দেওয়ার জন্য ভালো। অনেক অনলাইন সফটওয়্যার রঙিন, একাধিক কলামের সিভি ঠিকমতো পড়তে পারে না। পোর্টালে আপলোডের জন্য এক কলামের সাদামাটা সিভি নিন, যেমন আমাদের সিভি বিল্ডারের ATS লেআউট।' },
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
