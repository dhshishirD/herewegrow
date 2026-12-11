// Search titles and descriptions, shared by the build-time pages (scripts/seo.ts)
// and the app (src/lib/seo.ts) so both always say the same thing.
// Bangla first, with the English terms people also search for.

import { biodataSeo } from './biodataStyles';
import { PRODUCTS } from './catalog';
import { DESIGN_LIST, FREE_DESIGN_COUNT } from './designList';
import { europassSeo } from './europassPages';
import { findGuide } from './guides';
import { higherStudySeo } from './higherStudyPages';
import { INTERVIEW_PATH, INTERVIEW_SEO } from './interviewPage';
import { JOB_CIRCULARS_PATH, JOB_CIRCULARS_SEO } from './jobCircularsPage';
import { SECTORS, SINGLE_TEMPLATE_PRICE, TEMPLATES, findTemplate } from './templates';
import { isVariant, shouldIndex } from './templateTiers';

export interface RouteSeo {
  title: string;
  description: string;
}

const bn = (n: number | string) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const price = (id: string) => PRODUCTS.find((p) => p.id === id)?.price ?? 0;

const STATIC: Record<string, RouteSeo> = {
  '/': {
    title: 'HereWeGrow | সিভি রাইটিং, সিভি ফরম্যাট ও ফ্রি টুলস',
    description:
      'বাংলাদেশের চাকরিপ্রার্থীদের জন্য বিশেষজ্ঞ সিভি রাইটিং, Word-এ এডিটযোগ্য সিভি ফরম্যাট ও ফ্রি টুলস। Expert CV writing, editable CV templates and free tools. বিকাশ, নগদ বা রকেটে পেমেন্ট।',
  },
  '/services': {
    title: 'সিভি রাইটিং, লিংকডইন ও বিডিজবস প্রোফাইল, SOP | CV writing service Bangladesh | HereWeGrow',
    description: `নির্দিষ্ট দামে সিভি রাইটিং (৳${price('cv-fresher')} থেকে), সিভি রিভিউ ৳${price('cv-review')}, লিংকডইন প্রোফাইল ৳${price('linkedin-profile')}, বিডিজবস প্রোফাইল ৳${price('bdjobs-profile')}, SOP ও একাডেমিক সিভি। CV writing, LinkedIn and SOP services in Bangladesh.`,
  },
  '/templates': {
    title: 'Word CV Template ও সিভি টেমপ্লেট, বাংলাদেশ | HereWeGrow',
    description: `ATS-ফ্রেন্ডলি ও ডিজাইনড Word CV template, নিজে এডিটযোগ্য। প্রতিটি টেমপ্লেট ৳${bn(SINGLE_TEMPLATE_PRICE)}, bKash বা Nagad-এ পেমেন্টের পরই ডাউনলোড।`,
  },
  '/about': {
    title: 'About HereWeGrow and Career Solutions | CV expert in Bangladesh',
    description: '৫ বছরের অভিজ্ঞ সিভি কনসালট্যান্ট দেলোয়ার হাসান শিশির (ইংরেজিতে বিএ, এমএ, শাবিপ্রবি)। হাজারো সিভি, লিংকডইন ও বিডিজবস প্রোফাইল। Meet the CV expert behind HereWeGrow.',
  },
  '/contact': {
    title: 'যোগাযোগ করুন | Contact HereWeGrow',
    description: 'সিভি, টেমপ্লেট বা অর্ডার নিয়ে প্রশ্ন? নাম, ফোন নম্বর ও ছোট একটি বার্তা দিন, আমরা যোগাযোগ করব। Contact HereWeGrow by message or WhatsApp.',
  },
  '/guides': {
    title: 'ক্যারিয়ার গাইড: সিভি, ব্যাংক ও টেলিটক আবেদন | HereWeGrow',
    description: 'বাংলায় চাকরির গাইড: ব্যাংক জবের সিভি ফরম্যাট, ফ্রেশারের সিভি, ATS-ফ্রেন্ডলি সিভি, টেলিটকে ছবি ও স্বাক্ষরের সাইজ এবং সিভির সাধারণ ভুল।',
  },
  '/blog': {
    title: 'ব্লগ: সিভি লেখার নিয়ম ও চাকরির আবেদনের গাইড | HereWeGrow',
    description: 'বাংলায় সিভি, দরখাস্ত, ইমেইলে আবেদন ও ইন্টারভিউয়ের গাইড, নমুনা ও চেকলিস্টসহ। বাংলাদেশের চাকরিপ্রার্থীদের জন্য।',
  },
  '/tools': {
    title: 'ফ্রি জব টুলস: সিভি চেকার, ছবি রিসাইজার, আবেদনপত্র | HereWeGrow',
    description: 'চাকরির আবেদনের ফ্রি টুল: সিভি চেকার (ATS স্কোর), ছবি-স্বাক্ষর রিসাইজার, পাসপোর্ট সাইজ ছবি, আবেদনপত্র ও ভুয়া বিজ্ঞপ্তি চেকার। Free job tools for Bangladesh, no sign-up.',
  },
  '/builder': {
    title: 'Free CV Maker Bangladesh: ফ্রি সিভি তৈরি অনলাইনে, PDF | HereWeGrow',
    description: `Free CV maker for Bangladesh: ফর্ম পূরণ করে ${bn(DESIGN_LIST.length)}টি ডিজাইনে সিভি বানান (${bn(FREE_DESIGN_COUNT)}টি ফ্রি), PDF ও Word ডাউনলোড। ব্যাংক, শিক্ষক, নার্স, আইটি, গালফ। বাংলাদেশি তথ্য ও ছবিসহ, সাইন-আপ ছাড়া, মোবাইলে চলে।`,
  },
  '/linkedin-profile-optimization': {
    title: `লিংকডইন প্রোফাইল অপটিমাইজেশন সার্ভিস (৳${price('linkedin-profile')}) | LinkedIn profile optimization Bangladesh | HereWeGrow`,
    description: `রিক্রুটার-রেডি লিংকডইন প্রোফাইল: হেডলাইন, About, অভিজ্ঞতা ও কী-ওয়ার্ড নতুন করে লেখা, ৪৮ ঘণ্টায়। মাত্র ৳${price('linkedin-profile')}, বিকাশ/নগদে পেমেন্ট। LinkedIn profile makeover by CV experts in Bangladesh.`,
  },
  '/bdjobs-profile-optimization': {
    title: `বিডিজবস প্রোফাইল আপডেট ও সেটআপ সার্ভিস (৳${price('bdjobs-profile')}) | BDJobs profile service | HereWeGrow`,
    description: `বিডিজবস প্রোফাইল ১০০% সম্পূর্ণ: ক্যারিয়ার সামারি, স্কিল, অভিজ্ঞতা ও জব ক্যাটাগরি, ২৪ ঘণ্টায়। মাত্র ৳${price('bdjobs-profile')}। BDJobs profile update and setup by CV experts, ready for 1-click apply.`,
  },
  '/cv-for-gulf-jobs': {
    title: 'গাল্ফ চাকরির সিভি ফরম্যাট (সৌদি, আমিরাত, কাতার) | Gulf CV format for Bangladeshis | HereWeGrow',
    description: 'গাল্ফে চাকরির আবেদনের সিভি: ছবি, জাতীয়তা ও ব্যক্তিগত তথ্যসহ পরিষ্কার এক পাতা, ফোনেই বানান, PDF ডাউনলোড, শুরু বিনামূল্যে। Free Gulf CV maker for Saudi, UAE and Qatar jobs.',
  },
  '/pro': {
    title: 'HereWeGrow Pro: মার্কছাড়া সিভি ডাউনলোড ও প্রিমিয়াম ডিজাইন | Pro CV builder | HereWeGrow',
    description: '৳৪৯ থেকে প্রো পাস: মার্কছাড়া PDF ও Word, প্রিমিয়াম সিভি ডিজাইন, অনলাইনে সিভি সেভ ও টেমপ্লেটে ছাড়। বিকাশ বা নগদে একবার পেমেন্ট, নিজে থেকে নবায়ন নেই।',
  },
  '/tools/cv-checker': {
    title: 'ফ্রি সিভি চেকার: ATS স্কোর ও সংশোধন | Free CV checker Bangladesh | HereWeGrow',
    description: 'সিভি PDF আপলোড করে ১০০-এর মধ্যে ATS-ধাঁচের স্কোর ও সংশোধনের তালিকা পান। ফ্রি, সাইন-আপ ছাড়া, ফাইল ব্রাউজারেই থাকে। Free ATS CV checker for Bangladeshi job seekers.',
  },
  '/tools/application-letter': {
    title: 'চাকরির আবেদনপত্র লেখার নিয়ম ও জেনারেটর | Job application letter | HereWeGrow',
    description: 'সরকারি বা বেসরকারি চাকরির আবেদনপত্র বাংলা ও ইংরেজিতে মিনিটেই লিখুন, কপি করুন বা Word নামান। ফ্রি। Free job application letter generator for Bangladesh.',
  },
  '/tools/scam-shield': {
    title: 'ভুয়া চাকরির বিজ্ঞপ্তি চেনার উপায় ও চেকার | Fake job checker BD | HereWeGrow',
    description: 'বিজ্ঞপ্তি বা মেসেজ পেস্ট করে লাল পতাকা দেখুন: আগে টাকা চাওয়া, বিকাশে পেমেন্ট, RL নম্বর নেই। ফ্রি, ব্রাউজারেই চলে। Free fake job and overseas job scam checker.',
  },
  '/tools/job-match': {
    title: 'সিভি ও চাকরির বিজ্ঞাপন ম্যাচ চেকার | CV keyword match | HereWeGrow',
    description: 'চাকরির বিজ্ঞাপন ও সিভি পেস্ট করে দেখুন কোন দক্ষতা ও কীওয়ার্ড বাদ পড়েছে। ফ্রি, ব্রাউজারেই চলে। Match your CV to a job description for free.',
  },
  '/tools/photo-signature-resizer': {
    title: 'ছবি ও স্বাক্ষর রিসাইজার: ৩০০×৩০০, ৩০০×৮০ | Photo resizer | HereWeGrow',
    description: 'টেলিটক ও সরকারি চাকরির ফর্মের ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০, পাসপোর্ট ও স্ট্যাম্প সাইজ, KB কমানো। ফ্রি, ব্রাউজারেই চলে। Free photo and signature resizer.',
  },
  '/tools/professional-cv-photo': {
    title: 'সিভির জন্য ছবি: সাদা ব্যাকগ্রাউন্ড | CV photo maker | HereWeGrow',
    description: 'সিভির জন্য পেশাদার ছবি বানান: ব্যাকগ্রাউন্ড সরিয়ে সাদা বা হালকা রং, ৪:৫ ও ১:১ ফ্রেম। ফ্রি, ব্রাউজারেই চলে, ছবি আপলোড হয় না। Professional photo for CV.',
  },
  '/tools/passport-size-photo-maker': {
    title: 'পাসপোর্ট সাইজ ছবি মেকার | Passport size photo maker | HereWeGrow',
    description: 'অনলাইনে পাসপোর্ট সাইজ ছবি (৩৫×৪৫ মিমি), স্ট্যাম্প সাইজ ও ২×২ ইঞ্চি বানান। ফ্রি, ব্রাউজারেই চলে, ছবি আপলোড হয় না। Free passport photo maker.',
  },
};

/** English titles shared by more than one indexable template page. Only those pages get the page count added, so titles stay short and no two match. */
let sharedTitles: Set<string> | undefined;
function isSharedTitle(en: string): boolean {
  if (!sharedTitles) {
    const seen = new Set<string>();
    sharedTitles = new Set();
    for (const t of TEMPLATES) {
      if (!shouldIndex(t) || isVariant(t.id)) continue;
      if (seen.has(t.title.en)) sharedTitles.add(t.title.en);
      seen.add(t.title.en);
    }
  }
  return sharedTitles.has(en);
}

type SeoTemplate = (typeof TEMPLATES)[number];

/** Search title for a template page without a manual `meta`: at most 60 characters, Bangla name first. */
export function templateTitle(t: SeoTemplate): string {
  const tag = isSharedTitle(t.title.en) ? ` (${bn(t.pages)} পৃষ্ঠা)` : '';
  let name = t.title.bn;
  // A long leading "প্রফেশনাল সিভি ফরম্যাট – " prefix is dropped when the title would not fit.
  if ((name + tag).length > 60) name = name.replace(/^[^–]*সিভি ফরম্যাট\s*–\s*/, '');
  const base = name + tag;
  for (const suffix of [' | Word CV | HereWeGrow', ' | Word CV', ' | HereWeGrow', '']) {
    if ((base + suffix).length <= 60) return base + suffix;
  }
  return base;
}

/** Search description for a template page without a manual `meta`: at most 155 characters. */
export function templateDescription(t: SeoTemplate): string {
  const sector = SECTORS.find((s) => s.id === t.sector)!;
  const style = t.style === 'ats' ? 'ATS-ফ্রেন্ডলি' : 'ডিজাইনড';
  const p = `৳${bn(SINGLE_TEMPLATE_PRICE)}`;
  const a = `${t.title.bn}: ${bn(t.pages)} পৃষ্ঠার ${style} সিভি, Word-এ এডিট করুন। ${sector.name.bn} চাকরির জন্য। ${p}, বিকাশ/নগদে পেমেন্ট করে সাথে সাথে ডাউনলোড।`;
  if (a.length <= 155) return a;
  const b = `${t.title.bn}: ${bn(t.pages)} পৃষ্ঠার ${style} সিভি, Word-এ এডিট করুন। ${p}, সাথে সাথে ডাউনলোড।`;
  if (b.length <= 155) return b;
  return `${t.title.bn}: Word সিভি, এডিট করুন। ${p}, সাথে সাথে ডাউনলোড।`;
}

export function routeSeo(path: string): RouteSeo | undefined {
  if (STATIC[path]) return STATIC[path];
  const bio = biodataSeo(path);
  if (bio) return { title: bio.title, description: bio.description };
  const ep = europassSeo(path);
  if (ep) return { title: ep.title, description: ep.description };
  const hs = higherStudySeo(path);
  if (hs) return { title: hs.title, description: hs.description };
  if (path === JOB_CIRCULARS_PATH) return { title: JOB_CIRCULARS_SEO.title, description: JOB_CIRCULARS_SEO.description };
  if (path === INTERVIEW_PATH) return { title: INTERVIEW_SEO.title, description: INTERVIEW_SEO.description };
  const gm = path.match(/^\/guides\/([a-z0-9-]+)$/);
  const guide = gm ? findGuide(gm[1]) : undefined;
  if (guide) return guide.seo ?? { title: `${guide.title.bn} | HereWeGrow`, description: guide.summary };
  const m = path.match(/^\/templates\/([a-z0-9-]+)$/);
  const t = m ? findTemplate(m[1]) : undefined;
  if (!t) return undefined;
  if (t.meta) return { title: t.meta.title, description: t.meta.description };
  return { title: templateTitle(t), description: templateDescription(t) };
}
