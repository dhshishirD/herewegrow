// Sample application letters shown on /tools/application-letter, built with the same generator as the tool.
// Every name, address and number is made up. Replace them with your own and match the wording of the real circular.
import { buildLetter, emptyLetter, type LetterInput } from './applicationLetter';

export interface LetterSample {
  id: string;
  label: { en: string; bn: string };
  /** Who it suits and what to change. */
  note: { en: string; bn: string };
  /** For an email application: the subject line to use. */
  subject?: { en: string; bn: string };
  input: LetterInput;
  text: string;
}

const make = (over: Partial<LetterInput>): LetterInput => ({ ...emptyLetter('bn'), date: '১ ডিসেম্বর ২০২৬', ...over });

const RAW: Omit<LetterSample, 'text'>[] = [
  {
    id: 'bank-fresher',
    label: { en: 'Bank job, fresher', bn: 'ব্যাংকের চাকরি, ফ্রেশার' },
    note: { en: 'For a bank circular. Use the post name exactly as printed and keep it to one page.', bn: 'ব্যাংকের বিজ্ঞপ্তির জন্য। পদের নাম বিজ্ঞপ্তিতে যেমন ছাপা, হুবহু লিখুন এবং এক পাতার মধ্যে রাখুন।' },
    input: make({
      kind: 'private', name: 'রাহিম আহমেদ (কাল্পনিক নাম)', address: 'মিরপুর-১০, ঢাকা-১২১৬', phone: '01XXX-XXXXXX', email: 'rahim.example@gmail.com',
      post: 'ট্রেইনি অফিসার', org: 'উদাহরণ ব্যাংক পিএলসি', orgAddress: 'প্রধান কার্যালয়, মতিঝিল, ঢাকা', source: 'বিডিজবস',
      education: 'বিবিএ (ফাইনান্স), উদাহরণ বিশ্ববিদ্যালয়, সিজিপিএ ৩.৪৫/৪.০০', experience: 'কোনো পূর্ব অভিজ্ঞতা নেই; ব্যাংকে তিন মাসের ইন্টার্নশিপ সম্পন্ন করেছি।',
      strengths: 'এমএস এক্সেল, গ্রাহকসেবা ও দলগত কাজ',
    }),
  },
  {
    id: 'ngo-officer',
    label: { en: 'NGO programme officer', bn: 'এনজিও, প্রোগ্রাম অফিসার' },
    note: { en: 'For development organisations. Show field work and reporting, with numbers if you have them.', bn: 'উন্নয়ন সংস্থার জন্য। মাঠ পর্যায়ের কাজ ও রিপোর্টিং দেখান, সংখ্যা থাকলে দিন।' },
    input: make({
      kind: 'private', name: 'সাবিনা ইয়াসমিন (কাল্পনিক নাম)', address: 'সদর, কুমিল্লা', phone: '01XXX-XXXXXX', email: 'sabina.example@gmail.com',
      post: 'প্রোগ্রাম অফিসার', org: 'উদাহরণ উন্নয়ন সংস্থা', orgAddress: 'ধানমন্ডি, ঢাকা', source: 'এনজিও জব পোর্টাল',
      education: 'এমএসএস (সমাজকর্ম), উদাহরণ বিশ্ববিদ্যালয়', experience: 'একটি স্থানীয় সংস্থায় দুই বছর মাঠ সংগঠক হিসেবে কাজ করেছি এবং মাসিক অগ্রগতি প্রতিবেদন তৈরি করেছি।',
      strengths: 'কমিউনিটি মোবিলাইজেশন, ডেটা এন্ট্রি, প্রতিবেদন লেখা',
    }),
  },
  {
    id: 'govt-fresher',
    label: { en: 'Government job, fresher', bn: 'সরকারি চাকরি, ফ্রেশার' },
    note: { en: 'Government circulars often fix the form and papers. Follow the circular first; this is the traditional wording.', bn: 'সরকারি বিজ্ঞপ্তিতে অনেক সময় ফর্ম ও কাগজ নির্দিষ্ট থাকে। আগে বিজ্ঞপ্তি মানুন; এটি প্রচলিত ভাষার নমুনা।' },
    input: make({
      kind: 'govt', name: 'মোঃ কামরুল হাসান (কাল্পনিক নাম)', address: 'গ্রাম: উদাহরণপুর, ডাকঘর: সদর, জেলা: ময়মনসিংহ', phone: '01XXX-XXXXXX', email: '',
      post: 'অফিস সহকারী কাম কম্পিউটার মুদ্রাক্ষরিক', org: 'উদাহরণ কার্যালয়ের নিয়োগ কমিটি', orgAddress: 'ময়মনসিংহ', source: 'দৈনিক পত্রিকা',
      education: 'এইচএসসি (ব্যবসায় শিক্ষা), জিপিএ ৪.৫০', experience: '', strengths: '',
    }),
  },
  {
    id: 'email-private',
    label: { en: 'Applying by email, private company', bn: 'ইমেইলে আবেদন, বেসরকারি কোম্পানি' },
    note: { en: 'Paste this into the body of the email and attach your CV as PDF. Name the file with your name and the post.', bn: 'ইমেইলের বডিতে বসান এবং সিভি PDF করে সংযুক্ত করুন। ফাইলের নামে আপনার নাম ও পদ রাখুন।' },
    subject: { en: 'Subject: Application for Sales Executive – Tanvir Hossain', bn: 'Subject: Application for Sales Executive – Tanvir Hossain' },
    input: make({
      kind: 'private', name: 'তানভীর হোসেন (কাল্পনিক নাম)', address: 'উত্তরা, ঢাকা', phone: '01XXX-XXXXXX', email: 'tanvir.example@gmail.com',
      post: 'সেলস এক্সিকিউটিভ', org: 'উদাহরণ ট্রেডিং লিমিটেড', orgAddress: '', source: 'ফেসবুক পেজ',
      education: 'বিবিএ (মার্কেটিং)', experience: 'একটি খুচরা প্রতিষ্ঠানে দুই বছর সেলস সহকারী হিসেবে কাজ করেছি।', strengths: 'গ্রাহকের সাথে যোগাযোগ, লক্ষ্যমাত্রা পূরণ, দ্রুত শেখা',
    }),
  },
  {
    id: 'english-private',
    label: { en: 'English letter, private job', bn: 'ইংরেজি চিঠি, বেসরকারি চাকরি' },
    note: { en: 'For a circular written in English. Keep sentences short and match the key skills in the ad.', bn: 'ইংরেজিতে লেখা বিজ্ঞপ্তির জন্য। বাক্য ছোট রাখুন এবং বিজ্ঞাপনের মূল দক্ষতার সাথে মিল রাখুন।' },
    input: { ...emptyLetter('en'), date: '1 December 2026', kind: 'private', name: 'Nusrat Jahan (sample name)', address: 'Chattogram', phone: '01XXX-XXXXXX', email: 'nusrat.example@gmail.com', post: 'Marketing Executive', org: 'Example Brands Ltd.', orgAddress: 'Gulshan, Dhaka', source: 'LinkedIn', education: 'BBA in Marketing', experience: 'One year as a social media assistant, managing posts and monthly reports.', strengths: 'Content planning, Canva, MS Excel' },
  },
];

export const LETTER_SAMPLES: LetterSample[] = RAW.map((s) => ({ ...s, text: buildLetter(s.input) }));
