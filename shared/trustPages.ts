// Single source of truth for trust, legal, and brand pages (/about, /contact, /privacy, /terms).
// Shared by React pages and scripts/seo.ts so static HTML and hydrated UI match cleanly.

import { SUPPORT_WHATSAPP_DISPLAY, type Bilingual } from './catalog';

export interface PolicySection {
  h: Bilingual;
  p: Bilingual[];
}

export const POLICY_UPDATED: Bilingual = {
  en: 'Last updated: 10 December 2026',
  bn: 'সর্বশেষ হালনাগাদ: ১০ ডিসেম্বর ২০২৬',
};

export const PRIVACY_SECTIONS: PolicySection[] = [
  {
    h: { en: 'What we collect', bn: 'আমরা কী সংগ্রহ করি' },
    p: [
      {
        en: 'When you order, we collect your name, WhatsApp number, optional email and any note you add. Our payment partner processes your payment; we do not see your bKash, Nagad or Rocket PIN.',
        bn: 'অর্ডারের সময় আমরা আপনার নাম, হোয়াটসঅ্যাপ নম্বর, ঐচ্ছিক ইমেইল ও আপনার দেওয়া নোট সংগ্রহ করি। পেমেন্ট প্রক্রিয়া করে আমাদের পেমেন্ট পার্টনার; আমরা আপনার বিকাশ, নগদ বা রকেটের পিন দেখি না।',
      },
      {
        en: 'The CV you send us is used only to do the work you ordered.',
        bn: 'আপনার পাঠানো সিভি শুধু আপনার অর্ডার করা কাজের জন্যই ব্যবহার হয়।',
      },
    ],
  },
  {
    h: { en: 'Free tools', bn: 'ফ্রি টুলস' },
    p: [
      {
        en: 'The CV checker, photo resizer, passport photo maker, CV photo tool, job-match checker and scam shield work inside your browser. Your files and pasted text are not uploaded to our servers.',
        bn: 'সিভি চেকার, ছবি রিসাইজার, পাসপোর্ট ছবি মেকার, সিভি ছবি টুল, জব-ম্যাচ চেকার ও স্ক্যাম শিল্ড আপনার ব্রাউজারের ভেতরেই কাজ করে। আপনার ফাইল বা পেস্ট করা লেখা আমাদের সার্ভারে আপলোড হয় না।',
      },
    ],
  },
  {
    h: { en: 'What we never do', bn: 'আমরা যা কখনো করি না' },
    p: [
      {
        en: 'We never sell or share your CV or contact details. We do not show your CV as a sample without your written permission.',
        bn: 'আমরা কখনো আপনার সিভি বা যোগাযোগের তথ্য বিক্রি বা শেয়ার করি না। আপনার লিখিত অনুমতি ছাড়া আপনার সিভি নমুনা হিসেবে দেখাই না।',
      },
    ],
  },
  {
    h: { en: 'Cookies, analytics and advertising', bn: 'কুকি, অ্যানালিটিক্স ও বিজ্ঞাপন' },
    p: [
      {
        en: 'We use Google Analytics to count visits and understand which guides or tools help job seekers most. Google Analytics may set cookies in your browser.',
        bn: 'সাইটের ভিজিট গণনা এবং কোন গাইড বা টুল চাকরিপ্রার্থীদের বেশি কাজে আসছে তা বুঝতে আমরা Google Analytics ব্যবহার করি। Google Analytics আপনার ব্রাউজারে কুকি সেট করতে পারে।',
      },
      {
        en: 'We may display ads through Google AdSense or similar third-party ad networks to keep our free CV builder, guides and job tools free. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this site or other websites. You can manage or opt out of personalized advertising through Google Ads Settings or your browser cookie controls.',
        bn: 'আমাদের ফ্রি সিভি বিল্ডার, গাইড ও জব টুলস বিনামূল্যে চালু রাখতে আমরা Google AdSense বা সমমানের তৃতীয় পক্ষের বিজ্ঞাপন নেটওয়ার্ক ব্যবহার করতে পারি। Google-সহ তৃতীয় পক্ষের ভেন্ডররা এই সাইট বা অন্যান্য ওয়েবসাইটে আপনার পূর্ববর্তী ভিজিটের ভিত্তিতে বিজ্ঞাপন দেখাতে কুকি ব্যবহার করতে পারে। আপনি Google Ads Settings অথবা আপনার ব্রাউজারের কুকি সেটিংস থেকে পার্সোনালাইজড বিজ্ঞাপন নিয়ন্ত্রণ বা বন্ধ করতে পারেন।',
      },
      {
        en: 'We also run our own simple analytics: which pages are viewed and which buttons are used. It uses a random ID kept in your browser; our own analytics sets no cookies. If you are signed in, your visits are linked to your account. If you buy something, the purchase is linked to this anonymous browser ID so we can see which page led to it. We do not store your IP address, only your country and device type. Raw records are kept for 90 days, after which only daily totals remain.',
        bn: 'আমরা নিজস্ব সহজ অ্যানালিটিক্স চালাই: কোন পেজ দেখা হয় ও কোন বাটন ব্যবহার হয়। এতে আপনার ব্রাউজারে রাখা একটি এলোমেলো আইডি ব্যবহার হয়; আমাদের নিজস্ব অ্যানালিটিক্স কোনো কুকি সেট করে না। সাইন ইন থাকলে আপনার ভিজিট আপনার অ্যাকাউন্টের সাথে যুক্ত হয়। কিছু কিনলে সেই কেনাকাটা এই বেনামি ব্রাউজার আইডির সাথে যুক্ত হয়, যাতে আমরা বুঝতে পারি কোন পেজ থেকে এসেছে। আমরা আপনার আইপি অ্যাড্রেস রাখি না, শুধু দেশ ও ডিভাইসের ধরন রাখি। মূল রেকর্ড ৯০ দিন থাকে, তারপর শুধু দৈনিক মোট সংখ্যা থাকে।',
      },
    ],
  },
  {
    h: { en: 'Contact form and data deletion', bn: 'যোগাযোগ ফর্ম ও তথ্য মুছে ফেলা' },
    p: [
      {
        en: 'Messages you send through the contact form are saved together with the page you were on, the advertising source you came from (if any) and the anonymous browser ID. They are used only to reply to you.',
        bn: 'যোগাযোগ ফর্মে পাঠানো মেসেজ সংরক্ষণ করা হয়, সাথে থাকে আপনি যে পেজে ছিলেন, যে বিজ্ঞাপন থেকে এসেছেন (যদি থাকে) এবং বেনামি ব্রাউজার আইডি। এগুলো শুধু আপনাকে উত্তর দিতে ব্যবহার হয়।',
      },
      {
        en: `Message ${SUPPORT_WHATSAPP_DISPLAY} on WhatsApp to ask us to delete your files, analytics ID or contact messages. We delete them within 7 days.`,
        bn: `আপনার ফাইল, অ্যানালিটিক্স আইডি বা যোগাযোগের মেসেজ মুছতে হোয়াটসঅ্যাপে ${SUPPORT_WHATSAPP_DISPLAY} নম্বরে জানান। ৭ দিনের মধ্যে মুছে ফেলা হবে।`,
      },
    ],
  },
  {
    h: { en: 'CV Partners and their clients', bn: 'CV পার্টনার ও তাদের ক্লায়েন্ট' },
    p: [
      {
        en: 'CV Partners keep their clients\' CV details (name, phone, email, photo, work and education) in a private folder inside the Partner Workspace. Only that partner can open it. We do not collect NID or passport numbers.',
        bn: 'CV পার্টনাররা তাদের ক্লায়েন্টের CV-র তথ্য (নাম, ফোন, ইমেইল, ছবি, কাজ ও শিক্ষা) পার্টনার ওয়ার্কস্পেসের একটি ব্যক্তিগত ফোল্ডারে রাখেন। শুধু সেই পার্টনারই তা খুলতে পারেন। আমরা NID বা পাসপোর্ট নম্বর নিই না।',
      },
      {
        en: 'If a client fills a partner\'s intake link, the details go only to that partner. We do not use client details for our own marketing and never sell them. The partner can export or delete a client at any time; a client can ask the partner, or us on WhatsApp, to delete their details.',
        bn: 'ক্লায়েন্ট কোনো পার্টনারের লিংকে ফর্ম পূরণ করলে তথ্য শুধু সেই পার্টনারের কাছে যায়। আমরা ক্লায়েন্টের তথ্য নিজেদের মার্কেটিংয়ে ব্যবহার করি না, কখনো বিক্রিও করি না। পার্টনার যেকোনো সময় ক্লায়েন্টের তথ্য এক্সপোর্ট বা মুছতে পারেন; ক্লায়েন্ট পার্টনারকে বা আমাদের হোয়াটসঅ্যাপে জানিয়ে তথ্য মুছতে পারেন।',
      },
      {
        en: 'To stop abuse we keep the count of CVs delivered, the partner\'s device IDs (at most 2 active devices) and the IP of intake-form submissions for a short time for rate limits.',
        bn: 'অপব্যবহার ঠেকাতে আমরা ডেলিভার হওয়া CV-র সংখ্যা, পার্টনারের ডিভাইস আইডি (সর্বোচ্চ ২টি সক্রিয় ডিভাইস) এবং ফর্ম জমার সীমা ঠিক রাখতে অল্প সময়ের জন্য আইপি ব্যবহার করি।',
      },
    ],
  },
];

export const TERMS_SECTIONS: PolicySection[] = [
  {
    h: { en: 'Services', bn: 'সার্ভিস' },
    p: [
      {
        en: 'Delivery times start when we receive your CV or details after payment. Each service includes the number of changes listed on its page.',
        bn: 'পেমেন্টের পর আপনার সিভি বা তথ্য পাওয়া থেকে ডেলিভারির সময় গণনা শুরু হয়। প্রতিটি সার্ভিসে পেজে উল্লেখিত সংখ্যক সংশোধন অন্তর্ভুক্ত।',
      },
      {
        en: 'We write from the information you give us. You are responsible for checking that every fact in your CV is true.',
        bn: 'আপনার দেওয়া তথ্য থেকেই আমরা লিখি। সিভির প্রতিটি তথ্য সত্য কিনা তা যাচাইয়ের দায়িত্ব আপনার।',
      },
      {
        en: 'No service can guarantee a job or an interview.',
        bn: 'কোনো সার্ভিস চাকরি বা ইন্টারভিউয়ের নিশ্চয়তা দিতে পারে না।',
      },
    ],
  },
  {
    h: { en: 'Templates and digital passes', bn: 'টেমপ্লেট ও ডিজিটাল পাস' },
    p: [
      {
        en: 'Word templates and downloadable files are for your personal use. Please do not resell, redistribute or upload them to public file-sharing sites.',
        bn: 'ওয়ার্ড টেমপ্লেট ও ডাউনলোডযোগ্য ফাইল শুধু আপনার ব্যক্তিগত ব্যবহারের জন্য। অনুগ্রহ করে এগুলো বিক্রি, পুনর্বিতরণ বা পাবলিক সাইটে আপলোড করবেন না।',
      },
      {
        en: 'Pro and Partner passes remain active for the exact number of days stated at purchase and do not auto-renew.',
        bn: 'প্রো ও পার্টনার পাস কেনার সময় উল্লেখিত নির্দিষ্ট দিন পর্যন্ত সক্রিয় থাকে এবং স্বয়ংক্রিয়ভাবে রিনিউ হয় না।',
      },
    ],
  },
  {
    h: { en: 'Free tools and guides', bn: 'ফ্রি টুলস ও ক্যারিয়ার গাইড' },
    p: [
      {
        en: 'Our free tools (CV builder, CV checker, photo resizer, job-match checker, scam shield) and career guides are provided for educational and job-preparation purposes. Always verify official job circular deadlines, photo dimensions and application fees on the employer or government portal before applying.',
        bn: 'আমাদের ফ্রি টুলস (সিভি বিল্ডার, সিভি চেকার, ছবি রিসাইজার, জব-ম্যাচ চেকার, স্ক্যাম শিল্ড) ও ক্যারিয়ার গাইড চাকরি প্রস্তুতির সহায়তার জন্য দেওয়া হয়। আবেদন করার আগে নিয়োগকর্তা বা সরকারি ওয়েবসাইটে সার্কুলারের শেষ তারিখ, ছবির মাপ ও আবেদন ফি যাচাই করে নিন।',
      },
    ],
  },
  {
    h: { en: 'Refunds', bn: 'রিফান্ড' },
    p: [
      {
        en: 'If we have not started your service, you can ask for a full refund. If we cannot deliver within the stated time, you get a full refund.',
        bn: 'সার্ভিসের কাজ শুরু না হলে পুরো টাকা ফেরত চাইতে পারেন। নির্ধারিত সময়ে ডেলিভারি দিতে না পারলে পুরো টাকা ফেরত পাবেন।',
      },
      {
        en: 'Template packs are digital files, so they are refunded only if a file is broken and we cannot replace it.',
        bn: 'টেমপ্লেট প্যাক ডিজিটাল ফাইল, তাই শুধু ফাইল নষ্ট হলে এবং আমরা বদলে দিতে না পারলে রিফান্ড হয়।',
      },
      {
        en: `Refunds go back to the same bKash, Nagad or Rocket number within 3 working days. Ask on WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY}.`,
        bn: `রিফান্ড ৩ কর্মদিবসের মধ্যে একই বিকাশ, নগদ বা রকেট নম্বরে ফেরত যায়। হোয়াটসঅ্যাপে জানান: ${SUPPORT_WHATSAPP_DISPLAY}।`,
      },
    ],
  },
  {
    h: { en: 'Contact for policy questions', bn: 'নীতিমালা সংক্রান্ত যোগাযোগ' },
    p: [
      {
        en: `If you have questions about these terms or your order, message ${SUPPORT_WHATSAPP_DISPLAY} on WhatsApp or use our contact page.`,
        bn: `এই শর্তাবলি বা আপনার অর্ডার নিয়ে কোনো প্রশ্ন থাকলে হোয়াটসঅ্যাপে ${SUPPORT_WHATSAPP_DISPLAY} নম্বরে জানান অথবা আমাদের যোগাযোগ পেজ ব্যবহার করুন।`,
      },
    ],
  },
];

export const ABOUT_PROCESS = {
  heading: { en: 'How we work and verify quality', bn: 'আমরা কীভাবে কাজ ও মান যাচাই করি' },
  items: [
    {
      title: { en: 'No invented claims', bn: 'কোনো বানানো তথ্য নয়' },
      body: {
        en: 'Every CV, LinkedIn profile and SOP is built strictly from your real education, experience and skills—never fabricated metrics or fake titles.',
        bn: 'প্রতিটি সিভি, লিংকডইন প্রোফাইল ও SOP তৈরি হয় কেবল আপনার প্রকৃত শিক্ষা, অভিজ্ঞতা ও দক্ষতার ওপর ভিত্তি করে—কোনো বানানো সংখ্যা বা ভুয়া পদবি নয়।',
      },
    },
    {
      title: { en: 'Bangladesh & international standards', bn: 'বাংলাদেশ ও আন্তর্জাতিক মান' },
      body: {
        en: 'We tailor layouts separately for local corporate/BDJobs applications, government circulars, Gulf jobs, and European/academic formats like Europass.',
        bn: 'দেশের কর্পোরেট ও বিডিজবস, সরকারি সার্কুলার, গালফ চাকরি এবং ইউরোপীয় বা একাডেমিক (Europass) ফরম্যাটের জন্য আলাদাভাবে ডিজাইন ও লেখা সাজানো হয়।',
      },
    },
    {
      title: { en: 'Free tools before paid help', bn: 'পেইড সার্ভিসের আগে ফ্রি টুলস' },
      body: {
        en: 'Job seekers can build a clean CV, check ATS readiness, resize Teletalk photos and verify job circulars for free before ever paying for custom writing.',
        bn: 'কাস্টম সার্ভিস নেওয়ার আগেই চাকরিপ্রার্থীরা ফ্রি সিভি বিল্ডার, ATS চেকার, টেলিটক ছবি রিসাইজার ও সার্কুলার যাচাই টুল বিনামূল্যে ব্যবহার করতে পারেন।',
      },
    },
  ],
  links: [
    { href: '/services', label: { en: 'CV Writing & Profile Services', bn: 'সিভি রাইটিং ও প্রোফাইল সার্ভিস' } },
    { href: '/templates', label: { en: 'Word CV Templates', bn: 'ওয়ার্ড সিভি টেমপ্লেট' } },
    { href: '/tools', label: { en: 'Free Job & CV Tools', bn: 'ফ্রি সিভি ও জব টুলস' } },
    { href: '/guides', label: { en: 'Bangladesh Career Guides', bn: 'বাংলাদেশ ক্যারিয়ার গাইড' } },
    { href: '/contact', label: { en: 'Contact HereWeGrow', bn: 'যোগাযোগ করুন' } },
  ],
};

export const CONTACT_DETAILS = {
  heading: { en: 'Direct support & response time', bn: 'সরাসরি যোগাযোগ ও সহায়তার সময়' },
  intro: {
    en: 'Have a question about a CV order, Word template download, Pro pass or career guide? Send a message below or reach us directly on WhatsApp.',
    bn: 'সিভি অর্ডার, ওয়ার্ড টেমপ্লেট ডাউনলোড, প্রো পাস বা ক্যারিয়ার গাইড নিয়ে প্রশ্ন থাকলে নিচের ফর্মে মেসেজ দিন অথবা সরাসরি হোয়াটসঅ্যাপে যোগাযোগ করুন।',
  },
  cards: [
    {
      label: { en: 'WhatsApp Support', bn: 'হোয়াটসঅ্যাপ সাপোর্ট' },
      value: { en: SUPPORT_WHATSAPP_DISPLAY, bn: SUPPORT_WHATSAPP_DISPLAY },
      note: { en: 'Fastest for order status, CV revisions & file help.', bn: 'অর্ডার স্ট্যাটাস, সিভি সংশোধন ও ফাইল সহায়তার জন্য সবচেয়ে দ্রুত মাধ্যম।' },
    },
    {
      label: { en: 'Support Hours', bn: 'সাপোর্ট সময়' },
      value: { en: '10:00 AM – 10:00 PM (BST)', bn: 'সকাল ১০টা – রাত ১০টা (বাংলাদেশ সময়)' },
      note: { en: 'Open 7 days a week; messages sent overnight are answered the next morning.', bn: 'সপ্তাহে ৭ দিন খোলা; রাতে পাঠানো মেসেজের উত্তর পরদিন সকালে দেওয়া হয়।' },
    },
    {
      label: { en: 'Service Coverage', bn: 'সেবা এলাকা' },
      value: { en: 'All 64 districts of Bangladesh & abroad', bn: 'বাংলাদেশের ৬৪ জেলা ও প্রবাসী চাকরিপ্রার্থী' },
      note: { en: '100% online delivery via WhatsApp, email and instant browser downloads.', bn: 'হোয়াটসঅ্যাপ, ইমেইল ও তাৎক্ষণিক ডাউনলোডের মাধ্যমে সম্পূর্ণ অনলাইন ডেলিভারি।' },
    },
  ],
  checklistHeading: { en: 'What to include in your message', bn: 'মেসেজে যা উল্লেখ করলে দ্রুত সমাধান পাবেন' },
  checklist: [
    { en: 'Your order number or bKash/Nagad transaction ID (for paid orders)', bn: 'অর্ডার নম্বর বা বিকাশ/নগদ ট্রানজেকশন আইডি (পেইড অর্ডারের ক্ষেত্রে)' },
    { en: 'The target job role or country (for CV writing inquiries)', bn: 'আপনার কাঙ্ক্ষিত চাকরির পদ বা দেশ (সিভি লেখার পরামর্শের জন্য)' },
    { en: 'The page or template name if you noticed a technical issue', bn: 'কোনো টেকনিক্যাল সমস্যা হলে পেজ বা টেমপ্লেটের নাম' },
  ],
  faqHeading: { en: 'Common support questions', bn: 'সাধারণ প্রশ্ন ও উত্তর' },
  faq: [
    {
      q: { en: 'How quickly do you reply?', bn: 'কত দ্রুত উত্তর পাওয়া যায়?' },
      a: {
        en: 'WhatsApp messages are usually answered within 30 minutes to 2 hours during support hours (10 AM – 10 PM BST). Contact form messages are answered by phone or WhatsApp the same day.',
        bn: 'সাপোর্ট সময়ে (সকাল ১০টা – রাত ১০টা) হোয়াটসঅ্যাপে সাধারণত ৩০ মিনিট থেকে ২ ঘণ্টার মধ্যে উত্তর দেওয়া হয়। যোগাযোগ ফর্মের মেসেজেও একই দিনে কল বা মেসেজে যোগাযোগ করা হয়।',
      },
    },
    {
      q: { en: 'Where do I send my old CV after ordering?', bn: 'অর্ডার করার পর পুরোনো সিভি কোথায় পাঠাব?' },
      a: {
        en: `Send your existing CV (PDF, Word or clear photos) along with your order ID to ${SUPPORT_WHATSAPP_DISPLAY} on WhatsApp.`,
        bn: `অর্ডার আইডিসহ আপনার পুরোনো সিভি (PDF, Word বা স্পষ্ট ছবি) হোয়াটসঅ্যাপে ${SUPPORT_WHATSAPP_DISPLAY} নম্বরে পাঠিয়ে দিন।`,
      },
    },
    {
      q: { en: 'Can I request data deletion or a refund here?', bn: 'তথ্য মুছে ফেলা বা রিফান্ডের জন্য কি এখানে যোগাযোগ করা যাবে?' },
      a: {
        en: 'Yes. You can message us via the form or WhatsApp to request file deletion (within 7 days) or an eligible refund under our Terms and Privacy Policy.',
        bn: 'হ্যাঁ। আমাদের শর্তাবলি ও গোপনীয়তা নীতি অনুযায়ী ফাইল মুছে ফেলা (৭ দিনের মধ্যে) বা রিফান্ডের জন্য ফর্ম বা হোয়াটসঅ্যাপে জানাতে পারেন।',
      },
    },
  ],
};

export const DISCLAIMER_SECTIONS: PolicySection[] = [
  {
    h: { en: 'Independent career platform', bn: 'স্বাধীন ক্যারিয়ার প্ল্যাটফর্ম' },
    p: [
      {
        en: 'HereWeGrow (operated by Career Solutions) is an independent CV, career guide, and job-preparation platform. We are not affiliated with, endorsed by, or acting on behalf of any government ministry, Teletalk, Bangladesh Bank, public or private bank, NGO, or private employer listed on this website.',
        bn: 'HereWeGrow (Career Solutions পরিচালিত) একটি স্বাধীন সিভি, ক্যারিয়ার গাইড ও চাকরি প্রস্তুতি প্ল্যাটফর্ম। এই ওয়েবসাইটে উল্লেখিত কোনো সরকারি মন্ত্রণালয়, টেলিটক, বাংলাদেশ ব্যাংক, সরকারি বা বেসরকারি ব্যাংক, এনজিও বা নিয়োগকারী প্রতিষ্ঠানের সাথে আমাদের কোনো প্রাতিষ্ঠানিক সম্পর্ক বা অনুমোদন নেই।',
      },
    ],
  },
  {
    h: { en: 'Job circulars, deadlines and official portals', bn: 'চাকরির বিজ্ঞপ্তি, শেষ তারিখ ও অফিসিয়াল পোর্টাল' },
    p: [
      {
        en: 'Job circular summaries, deadlines, vacancies, and application steps are compiled from publicly available official portals for informational convenience. Always verify the latest circular PDF, eligibility rules, fee instructions, and deadline directly on the employer’s or government’s official website before applying.',
        bn: 'চাকরির বিজ্ঞপ্তির সারসংক্ষেপ, শেষ তারিখ, পদসংখ্যা ও আবেদনের নিয়ম সরকারি বা প্রতিষ্ঠানের অফিসিয়াল পোর্টাল থেকে তথ্য সহায়তার জন্য সংকলিত হয়। আবেদন করার আগে সর্বদা মূল অফিসিয়াল ওয়েবসাইট থেকে বিজ্ঞপ্তির PDF, যোগ্যতা, আবেদন ফি ও শেষ তারিখ যাচাই করে নিন।',
      },
      {
        en: 'HereWeGrow never charges money for job placement, interviews, or visa processing. Never send money to personal bKash/Nagad/Rocket numbers claiming to offer jobs.',
        bn: 'HereWeGrow চাকরি, ইন্টারভিউ বা ভিসা দেওয়ার বিনিময়ে কখনোই টাকা নেয় না। চাকরি দেওয়ার কথা বলে কোনো ব্যক্তিগত বিকাশ, নগদ বা রকেট নম্বরে টাকা পাঠাবেন না।',
      },
    ],
  },
  {
    h: { en: 'Salary guides, career advice and no job guarantee', bn: 'বেতন গাইড, ক্যারিয়ার পরামর্শ ও চাকরির নিশ্চয়তা' },
    p: [
      {
        en: 'Salary figures, ATS scores, career roadmaps, and interview answers are educational estimates and reference guides, not official offers or guarantees. No CV template, writing service, or free tool guarantees shortlisting, an interview, or employment.',
        bn: 'বেতন সংক্রান্ত তথ্য, ATS স্কোর, ক্যারিয়ার গাইড ও ইন্টারভিউ প্রশ্নোত্তর কেবল শিক্ষামূলক ও প্রস্তুতিমূলক ধারণা—কোনো অফিসিয়াল অফার বা নিশ্চয়তা নয়। কোনো সিভি টেমপ্লেট, রাইটিং সার্ভিস বা ফ্রি টুল শর্টলিস্ট, ইন্টারভিউ বা চাকরির নিশ্চয়তা দেয় না।',
      },
    ],
  },
  {
    h: { en: 'External links and advertising', bn: 'বাইরের লিংক ও বিজ্ঞাপন' },
    p: [
      {
        en: 'Some guides include links to official employer portals or third-party learning resources (including clearly disclosed affiliate links) and may display Google AdSense advertisements to keep our free tools accessible.',
        bn: 'কিছু গাইডে অফিসিয়াল নিয়োগ পোর্টাল বা তৃতীয় পক্ষের শেখার রিসোর্সের লিংক (প্রযোজ্য ক্ষেত্রে অ্যাফিলিয়েট লিংকসহ) থাকতে পারে এবং ফ্রি টুলস চালু রাখতে Google AdSense বিজ্ঞাপন প্রদর্শিত হতে পারে।',
      },
    ],
  },
];
