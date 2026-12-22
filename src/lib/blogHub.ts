import type { PublicPost } from '../../shared/blogSeo';

export type PillarId = 'all' | 'cv-ats' | 'jobs' | 'employers' | 'interview' | 'abroad';

export interface BlogPillar {
  id: PillarId;
  label: { en: string; bn: string };
}

export const BLOG_PILLARS: BlogPillar[] = [
  { id: 'all', label: { en: 'All Guides', bn: 'সব গাইড' } },
  { id: 'cv-ats', label: { en: 'CV Writing & ATS', bn: 'সিভি ও ATS' } },
  { id: 'jobs', label: { en: 'Govt, Bank & NGO', bn: 'চাকরি ও সার্কুলার' } },
  { id: 'employers', label: { en: 'Company & Salary', bn: 'কোম্পানি ও বেতন' } },
  { id: 'interview', label: { en: 'Interview & Email', bn: 'ইন্টারভিউ ও আবেদন' } },
  { id: 'abroad', label: { en: 'Study & Work Abroad', bn: 'বিদেশে উচ্চশিক্ষা ও কাজ' } },
];

export function classifyPostPillar(post: PublicPost): Exclude<PillarId, 'all'> {
  const hay = `${post.slug} ${post.title} ${post.keywords.join(' ')}`.toLowerCase();
  if (/europass|abroad|ielts|scholarship|sop|study|overseas|boesl|korea|বিদেশ|স্কলারশিপ|ইউরোপাস/.test(hay)) {
    return 'abroad';
  }
  if (/interview|cover-letter|email|linkedin|bdjobs|ইন্টারভিউ|কভার লেটার|দরখাস্ত/.test(hay)) {
    return 'interview';
  }
  if (/salary|company|therap|ollyo|optimizely|foodpanda|pathao|arogga|pharma|incepta|brac|icddr|bangladesh-bank|square|বেতন|কোম্পানি|ফার্মা/.test(hay)) {
    return 'employers';
  }
  if (/circular|govt|bank|ngo|teletalk|bcs|ntrca|চাকরি|সার্কুলার|ব্যাংক|সরকারি|এনজিও/.test(hay)) {
    return 'jobs';
  }
  return 'cv-ats';
}

export function pillarLabel(id: Exclude<PillarId, 'all'>): { en: string; bn: string } {
  return BLOG_PILLARS.find((p) => p.id === id)?.label ?? { en: 'CV & Career', bn: 'সিভি ও ক্যারিয়ার' };
}

export interface CareerTrackStep {
  slug?: string;
  href?: string;
  fallbackTitle: { en: string; bn: string };
}

export interface CareerTrack {
  id: string;
  badge: { en: string; bn: string };
  title: { en: string; bn: string };
  desc: { en: string; bn: string };
  steps: CareerTrackStep[];
}

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'fresher',
    badge: { en: 'Track 1 · 4 Steps', bn: 'পাঠ ১ · ৪ ধাপ' },
    title: { en: 'Freshers: Zero to Job-Ready CV', bn: 'ফ্রেশার: শূন্য থেকে চাকরির উপযোগী সিভি' },
    desc: {
      en: 'Pick the right tool, set clean fonts & skills, and export a < 1 MB ATS-safe PDF.',
      bn: 'সঠিক টুল বাছাই থেকে শুরু করে ফন্ট, স্কিল ও ১ MB-র নিচে ATS-সেফ PDF তৈরি।',
    },
    steps: [
      { slug: 'word-cv-vs-online-cv-builder', fallbackTitle: { en: 'MS Word vs Online CV Builder', bn: 'MS Word নাকি অনলাইন সিভি বিল্ডার' } },
      { slug: 'cv-font-ar-size', fallbackTitle: { en: 'Best CV Fonts & Sizes (10–24 pt)', bn: 'সিভির সেরা ফন্ট ও সাইজ' } },
      { slug: 'cv-te-skill-o-hobby', fallbackTitle: { en: 'Skills & Hobbies Examples', bn: 'সিভিতে স্কিল ও শখ লেখার নিয়ম' } },
      { slug: 'cv-file-name-o-pdf-size', fallbackTitle: { en: 'CV File Name & PDF Size Guide', bn: 'সিভি ফাইলের নাম ও PDF সাইজ' } },
    ],
  },
  {
    id: 'upgrade',
    badge: { en: 'Track 2 · 3 Steps', bn: 'পাঠ ২ · ৩ ধাপ' },
    title: { en: 'Upgrade an Old CV for Shortlists', bn: 'পুরোনো সিভি আপগ্রেড করে শর্টলিস্ট পান' },
    desc: {
      en: 'Fix Canva ATS traps, refresh old PDF/Word files privately, and write Action + Result bullets.',
      bn: 'পুরোনো সিভি এডিট, Canva-র ATS সমস্যা সমাধান এবং অভিজ্ঞতায় শক্তিশালী বুলেট পয়েন্ট।',
    },
    steps: [
      { slug: 'purono-cv-online-edit', fallbackTitle: { en: 'Edit Old PDF / Word CV Online', bn: 'পুরোনো PDF/Word সিভি অনলাইনে এডিট' } },
      { slug: 'canva-diye-cv-edit', fallbackTitle: { en: 'Canva CV Edit & ATS Warning', bn: 'Canva দিয়ে সিভি ও ATS সতর্কতা' } },
      { slug: 'cv-experience-bullet-point', fallbackTitle: { en: 'Experience Bullet Points (Action + Result)', bn: 'অভিজ্ঞতার বুলেট পয়েন্ট লেখার কৌশল' } },
    ],
  },
  {
    id: 'apply-bd',
    badge: { en: 'Track 3 · 3 Steps', bn: 'পাঠ ৩ · ৩ ধাপ' },
    title: { en: 'Govt, Bank & NGO Application Kit', bn: 'সরকারি, ব্যাংক ও এনজিও আবেদন কিট' },
    desc: {
      en: 'Verify official circulars, prepare 300×300 photos, and match your CV before applying.',
      bn: 'অফিসিয়াল সার্কুলার যাচাই, ৩০০×৩০০ ছবি-স্বাক্ষর তৈরি এবং সিভি ম্যাচিং।',
    },
    steps: [
      { href: '/jobs', fallbackTitle: { en: 'Browse Verified BD Jobs & Circulars', bn: 'ভেরিফায়েড জব সার্কুলার দেখুন' } },
      { href: '/tools/photo-signature-resizer', fallbackTitle: { en: '300×300 Photo & 300×80 Sign Resizer', bn: 'টেলিটক ৩০০×৩০০ ছবি ও স্বাক্ষর রিসাইজার' } },
      { href: '/tools/cv-checker', fallbackTitle: { en: 'Free ATS CV Score Checker', bn: 'ফ্রি ATS সিভি স্কোর চেকার' } },
    ],
  },
];

export const QUICK_TOOLS = [
  {
    href: '/builder',
    title: { en: 'Build ATS CV Free', bn: 'ফ্রি ATS সিভি বানান' },
    sub: { en: 'PDF & Word ready', bn: 'PDF ও Word রেডি' },
  },
  {
    href: '/tools/cv-checker',
    title: { en: 'Check CV Score', bn: 'সিভি স্কোর চেক' },
    sub: { en: 'Instant ATS audit', bn: 'তাৎক্ষণিক ATS চেক' },
  },
  {
    href: '/tools/photo-signature-resizer',
    title: { en: '300×300 Photo Tool', bn: '৩০০×৩০০ ছবি টুল' },
    sub: { en: 'Teletalk & Bank ready', bn: 'টেলিটক ও ব্যাংক সাইজ' },
  },
  {
    href: '/jobs',
    title: { en: 'Verified BD Jobs', bn: 'ভেরিফায়েড চাকরি' },
    sub: { en: 'Govt, Bank, NGO, IT', bn: 'সরকারি, ব্যাংক, এনজিও' },
  },
];
