// /free-cv-template: free CV downloads (Word, PDF, image). The files live in public/free-cv/ and are made by
// scripts/free-cv/ (placeholder text only). Used by the build (shared/freeCvHtml.ts) and src/pages/FreeCvPage.tsx.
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
  bestFor: string;
  /** Image description; also used as the picture's name in search data. */
  alt: string;
}

export const FREE_CV_FORMATS: FreeCvFormat[] = [
  { slug: 'simple-cv-format', name: 'Simple CV format', bn: 'সহজ সিভি ফরম্যাট', pages: 1, bestFor: 'সাধারণ অফিস চাকরির আবেদন। এক কলাম, রঙ ছাড়া, ছাপলেও পরিষ্কার থাকে।', alt: 'Simple CV format in Word, one page, black and white' },
  { slug: 'fresher-cv-format', name: 'CV format for freshers', bn: 'ফ্রেশারদের সিভি ফরম্যাট', pages: 1, bestFor: 'অভিজ্ঞতা ছাড়া প্রথম চাকরি। শিক্ষা, প্রজেক্ট ও ট্রেনিং আগে আসে।', alt: 'CV format for freshers, one page with education and training first' },
  { slug: 'professional-cv-format', name: 'Professional CV template', bn: 'অভিজ্ঞদের প্রফেশনাল সিভি', pages: 2, bestFor: 'কয়েক বছরের অভিজ্ঞতা। সারাংশ, মূল দক্ষতা ও অর্জনের জায়গা আছে।', alt: 'Professional two page CV template for experienced candidates' },
  { slug: 'bank-job-cv-format', name: 'Bank job CV format', bn: 'ব্যাংক চাকরির সিভি ফরম্যাট', pages: 2, bestFor: 'ব্যাংকে আবেদন। শিক্ষার ফলাফলের টেবিল, ব্যক্তিগত তথ্য ও ঘোষণা আছে।', alt: 'Bank job CV format with education table and declaration, two pages' },
  { slug: 'teacher-cv-format', name: 'Teacher CV format', bn: 'শিক্ষকের সিভি ফরম্যাট', pages: 1, bestFor: 'স্কুল, কলেজ বা কোচিংয়ে শিক্ষকতার আবেদন।', alt: 'Teacher CV format in Word with teaching experience section, one page' },
  { slug: 'it-fresher-cv-template', name: 'IT fresher CV template', bn: 'আইটি ফ্রেশারের সিভি', pages: 1, bestFor: 'সফটওয়্যার ও আইটির শুরুর পদ। টেকনিক্যাল স্কিল ও প্রজেক্ট আগে।', alt: 'Free IT CV template for freshers with technical skills and projects' },
  { slug: 'modern-cv-template', name: 'Modern two-column CV layout', bn: 'মডার্ন সিভি ডিজাইন', pages: 1, bestFor: 'হাতে বা ইমেইলে পাঠানোর সিভি, যেখানে একটু ডিজাইন চান। অনলাইন পোর্টালে এক কলামের ফরম্যাট নিন।', alt: 'Modern two column CV layout in Word with a side panel, one page' },
  { slug: 'bd-job-cv-format-with-photo', name: 'Job CV format with photo', bn: 'ছবিসহ চাকরির সিভি', pages: 2, bestFor: 'যে বিজ্ঞপ্তিতে ছবি ও ব্যক্তিগত তথ্য চাওয়া হয়।', alt: 'Job CV format with photo box and personal information, two pages' },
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
  description: `${FREE_CV_FORMATS.length} free CV templates to download in Word, PDF or image: simple, fresher, bank job, teacher and IT. No login. ফ্রি সিভি ফরম্যাট ডাউনলোড করুন।`,
  h1: 'Free CV Template Download: Word, PDF ও Image ফরম্যাট',
  answer: `নিচের ${N}টি CV template ফ্রি ডাউনলোড করুন। প্রতিটি পাবেন Word (DOCX), PDF ও ছবি (PNG) হিসেবে। Free CV format download করতে লগইন বা পেমেন্ট লাগে না। নিজের তথ্য বসাতে Word ফাইলটি নিন।`,
  jumpHeading: 'কোন CV format আপনার জন্য?',
  note: 'ফাইলের নাম, প্রতিষ্ঠান ও যোগাযোগের সব তথ্য খালি ঘর বা উদাহরণ। নিজের সত্য তথ্য বসান। বিজ্ঞপ্তিতে আলাদা নিয়ম থাকলে সেটিই মানুন।',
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
      '[বন্ধনীর] লেখা, YOUR NAME ও 20XX বদলে নিজের তথ্য লিখুন। যে সেকশন লাগবে না, মুছে দিন।',
      'পৃষ্ঠা, বানান ও তারিখ মিলিয়ে দেখুন।',
      '"Save As" থেকে PDF বেছে সেভ করুন। ফাইলের নাম দিন যেমন Your-Name-CV.pdf।',
    ],
  },
  {
    id: 'phone-docs',
    h2: 'মোবাইল ও Google Docs-এ ব্যবহার',
    p: [
      'ফোনে Word অ্যাপ বা Google Docs দিয়ে DOCX ফাইল খোলা যায়। Google Docs-এ খুলতে ফাইলটি Google Drive-এ আপলোড করে "Open with Google Docs" বেছে নিন।',
      'অ্যাপ বদলালে ফন্ট বা টেবিল কিছুটা সরে যেতে পারে, বিশেষ করে দুই কলামের ডিজাইনে। PDF পাঠানোর আগে প্রতিটি পৃষ্ঠা খুলে দেখুন।',
    ],
  },
  {
    id: 'checklist',
    h2: 'পাঠানোর আগে ৬টি চেক',
    ul: [
      'কোনো [বন্ধনী], YOUR NAME, XX বা example.com বাকি নেই।',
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
  { q: 'Free CV template Word ফাইল কি এডিট করা যায়?', a: 'হ্যাঁ। DOCX ফাইলের সব লেখা Word-এ বদলানো যায়। রঙ, ফন্ট ও সেকশনও বদলাতে পারবেন।' },
  { q: 'Download cv format in word করলে ফাইল কোথায় যায়?', a: 'সাধারণত ফোন বা কম্পিউটারের Downloads ফোল্ডারে। ফোনে না পেলে ব্রাউজারের Downloads তালিকা দেখুন।' },
  { q: 'কোন CV format ফ্রেশারের জন্য ভালো?', a: 'অভিজ্ঞতা না থাকলে "CV format for freshers" নিন। আইটির পদে "IT fresher CV template" বেশি মানানসই।' },
  { q: 'অনলাইন পোর্টালে আপলোডের জন্য কোন ডিজাইন নেব?', a: 'এক কলামের সাদামাটা ফরম্যাট নিন, যেমন Simple, Fresher বা Teacher। কোনো ডিজাইন সব সফটওয়্যারে একইভাবে পড়বে, এমন নিশ্চয়তা দেওয়া যায় না।' },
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
