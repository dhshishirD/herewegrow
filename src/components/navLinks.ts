// Every public link, in one place: the header menus and the footer read from here so they never drift apart.

import type { Bilingual } from '../../shared/builderContent';

export interface NavLink { href: string; label: Bilingual }

export const BUILDER_LINK: NavLink = { href: '/builder', label: { en: 'CV Builder', bn: 'সিভি বিল্ডার' } };

/** The few links that sit in the header bar itself. */
export const PRIMARY_LINKS: NavLink[] = [
  { href: '/jobs', label: { en: 'Jobs', bn: 'চাকরি' } },
  { href: '/templates', label: { en: 'Templates', bn: 'টেমপ্লেট' } },
  { href: '/services', label: { en: 'Services', bn: 'সার্ভিস' } },
  { href: '/tools', label: { en: 'Free tools', bn: 'ফ্রি টুলস' } },
];

/** The "Resources" menu. */
export const RESOURCE_LINKS: NavLink[] = [
  { href: '/jobs', label: { en: 'Verified BD jobs', bn: 'যাচাইকৃত চাকরির খবর' } },
  { href: '/job-circular-bangladesh', label: { en: 'Job circulars & alerts', bn: 'জব সার্কুলার ও অ্যালার্ট' } },
  { href: '/top-companies-salary-bangladesh', label: { en: 'BD salary guide', bn: 'বেতন গাইড (২০২৬)' } },
  { href: '/guides', label: { en: 'Career guides', bn: 'ক্যারিয়ার গাইড' } },
  { href: '/blog', label: { en: 'Blog', bn: 'ব্লগ' } },
  { href: '/careers', label: { en: 'Career roles and salaries', bn: 'ক্যারিয়ার রোল ও বেতন' } },
  { href: '/interview-questions-bangladesh', label: { en: 'Interview Q&A', bn: 'ইন্টারভিউ প্রশ্ন ও উত্তর' } },
  { href: '/about', label: { en: 'About us', bn: 'আমাদের কথা' } },
];

export interface LinkGroup { title: Bilingual; links: NavLink[] }

/** Footer columns, and the groups in the phone menu. */
export const LINK_GROUPS: LinkGroup[] = [
  {
    title: { en: 'Make a CV', bn: 'সিভি বানান' },
    links: [
      BUILDER_LINK,
      { href: '/templates', label: { en: 'CV templates', bn: 'সিভি টেমপ্লেট' } },
      { href: '/free-cv-template', label: { en: 'Free CV download', bn: 'ফ্রি সিভি ডাউনলোড' } },
      { href: '/cv-for-gulf-jobs', label: { en: 'Gulf job CV', bn: 'গালফ চাকরির সিভি' } },
      { href: '/europass-cv', label: { en: 'Europass-style CV', bn: 'ইউরোপাস সিভি' } },
      { href: '/europass-cv-template-word', label: { en: 'Europass Word template', bn: 'ইউরোপাস Word টেমপ্লেট' } },
      { href: '/templates/category/europass-cv', label: { en: 'Europass templates', bn: 'ইউরোপাস টেমপ্লেট' } },
      { href: '/higher-study', label: { en: 'Higher study CV', bn: 'উচ্চশিক্ষার সিভি' } },
      { href: '/academic-cv', label: { en: 'Academic CV', bn: 'একাডেমিক সিভি' } },
      { href: '/scholarship-cv', label: { en: 'Scholarship CV', bn: 'স্কলারশিপ সিভি' } },
      { href: '/templates/category/marriage-biodata', label: { en: 'Marriage biodata formats', bn: 'বিয়ের বায়োডাটা ফরম্যাট' } },
      { href: '/biodata', label: { en: 'Marriage biodata maker', bn: 'বিয়ের বায়োডাটা মেকার' } },
      { href: '/tools/cv-checker', label: { en: 'Free CV checker', bn: 'ফ্রি সিভি চেকার' } },
    ],
  },
  {
    title: { en: 'Services', bn: 'সার্ভিস' },
    links: [
      { href: '/services', label: { en: 'CV writing and review', bn: 'সিভি রাইটিং ও রিভিউ' } },
      { href: '/pro', label: { en: 'HereWeGrow Pro', bn: 'HereWeGrow প্রো' } },
      { href: '/linkedin-profile-optimization', label: { en: 'LinkedIn profile', bn: 'লিংকডইন প্রোফাইল' } },
      { href: '/bdjobs-profile-optimization', label: { en: 'BDJobs profile setup', bn: 'বিডিজবস প্রোফাইল সেটআপ' } },
      { href: '/partner', label: { en: 'CV Partner (for CV writers)', bn: 'সিভি পার্টনার (রাইটারদের জন্য)' } },
    ],
  },
  {
    title: { en: 'Free tools', bn: 'ফ্রি টুলস' },
    links: [
      { href: '/tools/cv-checker', label: { en: 'CV checker', bn: 'সিভি চেকার' } },
      { href: '/tools/photo-signature-resizer', label: { en: 'Photo and signature resizer', bn: 'ছবি ও স্বাক্ষর রিসাইজার' } },
      { href: '/tools/passport-size-photo-maker', label: { en: 'Passport size photo maker', bn: 'পাসপোর্ট সাইজ ছবি মেকার' } },
      { href: '/tools/professional-cv-photo', label: { en: 'Professional CV photo', bn: 'সিভির জন্য পেশাদার ছবি' } },
      { href: '/tools/application-letter', label: { en: 'Application letter', bn: 'আবেদনপত্র জেনারেটর' } },
      { href: '/tools/job-match', label: { en: 'CV and job ad match', bn: 'সিভি বনাম বিজ্ঞাপন ম্যাচ' } },
      { href: '/tools/scam-shield', label: { en: 'Fake job ad checker', bn: 'ভুয়া চাকরির বিজ্ঞপ্তি চেকার' } },
    ],
  },
  {
    title: { en: 'Learn and company', bn: 'শিখুন ও আমরা' },
    links: [
      ...RESOURCE_LINKS,
      { href: '/contact', label: { en: 'Contact', bn: 'যোগাযোগ' } },
    ],
  },
];

/** Official social pages, shown in the footer. Add new ones here. */
export const SOCIAL_LINKS: { name: string; href: string }[] = [
  { name: 'Facebook', href: 'https://www.facebook.com/share/1FQxPBWXoK/' },
  { name: 'Instagram', href: 'https://www.instagram.com/herewegrowpro' },
  { name: 'YouTube', href: 'https://youtube.com/@herewegrowpro' },
];
