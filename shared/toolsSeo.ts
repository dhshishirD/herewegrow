// Search-facing text for the free tools hub and the four tool pages that had almost no written content
// (CV checker, application letter, CV vs job ad match, fake job checker). One source for the React pages and the
// prerendered HTML (scripts/seo.ts), so both carry identical words, FAQ and structured data.
import { DESIGN_LIST, FREE_DESIGN_COUNT } from './designList';

const bnD = (n: number) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);

// Every sentence describes what the tool really does; see src/lib/cvAnalysis.ts, scamShield.ts, jobMatch.ts.

export interface Bi { en: string; bn: string }
export interface ToolFaq { q: Bi; a: Bi }
export interface ToolGuideData {
  path: string;
  /** Plain-answer paragraph right under the tool: the thing a searcher is looking for. */
  answer: Bi;
  stepsHeading: Bi;
  steps: { title: Bi; body: Bi }[];
  listHeading: Bi;
  list: Bi[];
  tipsHeading: Bi;
  tips: Bi[];
  faq: ToolFaq[];
  related: { href: string; label: Bi }[];
}

export const TOOLS_GUIDE_UPDATED = '2026-12-01';
export const TOOLS_GUIDE_UPDATED_LABEL: Bi = { en: '1 December 2026', bn: '১ ডিসেম্বর ২০২৬' };

export const CV_CHECKER_GUIDE: ToolGuideData = {
  path: '/tools/cv-checker',
  answer: {
    en: 'The CV checker reads your CV in your browser and gives a score out of 100 with a list of fixes. It looks at whether software can read the text, whether the layout is one column, whether key sections and contact details are present, and whether your points show numbers and action words. The score is a guide to what to fix, not what any employer or ATS will give you.',
    bn: 'সিভি চেকার আপনার ব্রাউজারেই সিভি পড়ে ১০০-এর মধ্যে স্কোর ও সংশোধনের তালিকা দেয়। এটি দেখে সফটওয়্যার আপনার টেক্সট পড়তে পারছে কি না, লেআউট এক-কলাম কি না, জরুরি অংশ ও যোগাযোগের তথ্য আছে কি না, এবং পয়েন্টে সংখ্যা ও কাজের শব্দ আছে কি না। স্কোর হলো কী ঠিক করবেন তার দিকনির্দেশ; কোনো নিয়োগকর্তা বা ATS ঠিক এই স্কোর দেবে, তা নয়।',
  },
  stepsHeading: { en: 'How to check your CV for ATS', bn: 'ATS-এর জন্য সিভি চেক করার নিয়ম' },
  steps: [
    { title: { en: 'Save your CV as a text PDF', bn: 'সিভি টেক্সট PDF করুন' }, body: { en: 'Export from Word or Google Docs. A scanned image or a photo saved as PDF cannot be read by software.', bn: 'Word বা Google Docs থেকে এক্সপোর্ট করুন। স্ক্যান করা বা ছবি থেকে বানানো PDF সফটওয়্যার পড়তে পারে না।' } },
    { title: { en: 'Upload it or paste the text', bn: 'আপলোড করুন বা টেক্সট পেস্ট করুন' }, body: { en: 'Choose the PDF, or paste your CV text. The file is read in your browser and is not sent to us.', bn: 'PDF বেছে নিন, অথবা সিভির লেখা পেস্ট করুন। ফাইল আপনার ব্রাউজারেই পড়া হয়, আমাদের কাছে যায় না।' } },
    { title: { en: 'Read the score and the fixes', bn: 'স্কোর ও সংশোধনের তালিকা দেখুন' }, body: { en: 'Each check that is not met has a short fix written for it. Work down the list from the top.', bn: 'যে চেক পূরণ হয়নি তার জন্য ছোট করে সংশোধন লেখা থাকে। তালিকার উপর থেকে নিচে ঠিক করুন।' } },
    { title: { en: 'Fix, then check again', bn: 'ঠিক করে আবার চেক করুন' }, body: { en: 'Edit the CV, save a new PDF and check again to see the score move.', bn: 'সিভি এডিট করে নতুন PDF সেভ করুন, তারপর আবার চেক করে স্কোর দেখুন।' } },
  ],
  listHeading: { en: 'What the CV checker looks at', bn: 'সিভি চেকার কী কী দেখে' },
  list: [
    { en: 'Text can be read by software, and a simple one-column layout', bn: 'সফটওয়্যার টেক্সট পড়তে পারে কি না এবং সহজ এক-কলাম লেআউট' },
    { en: 'Email address and mobile number', bn: 'ইমেইল ঠিকানা ও মোবাইল নম্বর' },
    { en: 'Career summary, experience, education and skills sections', bn: 'ক্যারিয়ার সামারি, অভিজ্ঞতা, শিক্ষা ও দক্ষতার অংশ' },
    { en: 'Results shown with numbers, and strong action words', bn: 'সংখ্যা দিয়ে ফলাফল এবং শক্তিশালী কাজের শব্দ' },
    { en: 'Filler phrases such as “responsible for” or “hard-working”', bn: '“responsible for” বা “hard-working”-এর মতো অপ্রয়োজনীয় শব্দ' },
    { en: 'Length, unneeded personal details and a LinkedIn link', bn: 'দৈর্ঘ্য, অপ্রয়োজনীয় ব্যক্তিগত তথ্য ও লিংকডইন লিংক' },
  ],
  tipsHeading: { en: 'What an ATS score can and cannot tell you', bn: 'ATS স্কোর কী বলে, কী বলে না' },
  tips: [
    { en: 'ATS stands for applicant tracking system, software some employers use to store and search CVs. Not every employer in Bangladesh uses one; many circulars are read by a person.', bn: 'ATS মানে অ্যাপ্লিকেন্ট ট্র্যাকিং সিস্টেম, কিছু নিয়োগকর্তা সিভি জমা ও খুঁজতে যে সফটওয়্যার ব্যবহার করেন। বাংলাদেশের সব নিয়োগকর্তা এটি ব্যবহার করেন না; অনেক বিজ্ঞপ্তির সিভি মানুষই পড়েন।' },
    { en: 'A higher score means fewer fixable problems. It does not predict an interview.', bn: 'বেশি স্কোর মানে ঠিক করার মতো সমস্যা কম। এটি ইন্টারভিউয়ের নিশ্চয়তা নয়।' },
    { en: 'To match a specific job, use the CV vs job ad match tool next.', bn: 'নির্দিষ্ট চাকরির সাথে মেলাতে পরে সিভি বনাম বিজ্ঞাপন ম্যাচ টুল ব্যবহার করুন।' },
  ],
  faq: [
    { q: { en: 'Is the CV checker free?', bn: 'সিভি চেকার কি ফ্রি?' }, a: { en: 'Yes. It is free and needs no sign-up.', bn: 'হ্যাঁ, ফ্রি এবং সাইন-আপ লাগে না।' } },
    { q: { en: 'Is my CV uploaded or stored?', bn: 'আমার সিভি কি আপলোড বা জমা হয়?' }, a: { en: 'No. The PDF is read inside your browser, so the file stays on your device.', bn: 'না। PDF আপনার ব্রাউজারের ভেতরেই পড়া হয়, ফাইল আপনার ডিভাইসেই থাকে।' } },
    { q: { en: 'Why does it say my text cannot be read?', bn: 'কেন বলছে আমার টেক্সট পড়া যাচ্ছে না?' }, a: { en: 'The PDF is probably a scan or an image. Save it again from Word or Google Docs as a normal PDF, or paste the text instead.', bn: 'সম্ভবত PDF-টি স্ক্যান বা ছবি। Word বা Google Docs থেকে সাধারণ PDF হিসেবে আবার সেভ করুন, অথবা টেক্সট পেস্ট করুন।' } },
    { q: { en: 'What is a good ATS score?', bn: 'ভালো ATS স্কোর কত?' }, a: { en: 'There is no standard ATS score; each tool counts differently. Aim to clear the fixes this tool lists rather than chase a number.', bn: 'ATS স্কোরের কোনো সর্বজনীন মান নেই; প্রতিটি টুল আলাদাভাবে গোনে। সংখ্যার পেছনে না ছুটে এই টুলের দেওয়া সংশোধনগুলো করুন।' } },
  ],
  related: [
    { href: '/tools/job-match', label: { en: 'Match your CV to a job ad', bn: 'সিভি বনাম চাকরির বিজ্ঞাপন ম্যাচ' } },
    { href: '/blog/free-resume-checker', label: { en: 'Guide: how to check your CV for free', bn: 'গাইড: ফ্রিতে সিভি চেক করার নিয়ম' } },
    { href: '/blog/cv-10-bhul', label: { en: 'Guide: common CV mistakes', bn: 'গাইড: সিভির ১০টি সাধারণ ভুল' } },
    { href: '/builder', label: { en: 'Free CV builder', bn: 'ফ্রি সিভি বিল্ডার' } },
    { href: '/tools/professional-cv-photo', label: { en: 'Professional CV photo', bn: 'সিভির জন্য পেশাদার ছবি' } },
  ],
};

export const LETTER_TOOL_GUIDE: ToolGuideData = {
  path: '/tools/application-letter',
  answer: {
    en: 'A job application letter (চাকরির আবেদনপত্র or দরখাস্ত) has a fixed order: date, the recipient and address, subject line, salutation, a short body saying the post you apply for and why you fit, enclosures, and a closing with your name and contact. This generator fills that order from a short form, in Bangla or English, so you can edit it, copy it or download it as a Word file.',
    bn: 'চাকরির আবেদনপত্র বা দরখাস্তের একটি নির্দিষ্ট ক্রম আছে: তারিখ, প্রাপক ও ঠিকানা, বিষয়, সম্বোধন, কোন পদে ও কেন যোগ্য তা নিয়ে ছোট মূল অংশ, সংযুক্তি, এবং শেষে আপনার নাম ও যোগাযোগ। এই জেনারেটর ছোট ফর্ম থেকে সেই ক্রমে চিঠি সাজিয়ে দেয়, বাংলা বা ইংরেজিতে, যাতে আপনি এডিট, কপি বা Word ফাইলে ডাউনলোড করতে পারেন।',
  },
  stepsHeading: { en: 'How to write a job application letter', bn: 'চাকরির আবেদনপত্র লেখার নিয়ম' },
  steps: [
    { title: { en: 'Pick the language and the post', bn: 'ভাষা ও পদ বেছে নিন' }, body: { en: 'Use the language the circular is written in. Write the post name exactly as the circular gives it.', bn: 'বিজ্ঞপ্তি যে ভাষায়, সেই ভাষা নিন। পদের নাম বিজ্ঞপ্তিতে যেভাবে আছে হুবহু লিখুন।' } },
    { title: { en: 'Fill in who it goes to', bn: 'কার কাছে যাবে লিখুন' }, body: { en: 'Add the office, address and date. Use the name or title the circular names.', bn: 'অফিস, ঠিকানা ও তারিখ দিন। বিজ্ঞপ্তিতে যে নাম বা পদবি আছে সেটাই লিখুন।' } },
    { title: { en: 'Add your details and strengths', bn: 'নিজের তথ্য ও শক্তির দিক যোগ করুন' }, body: { en: 'Give your name, qualification and one or two points that match the post.', bn: 'নাম, যোগ্যতা এবং পদের সাথে মেলে এমন এক-দুটি বিষয় দিন।' } },
    { title: { en: 'Edit and download', bn: 'এডিট করে ডাউনলোড করুন' }, body: { en: 'Read the letter once, correct names and dates, then copy it or download the Word file.', bn: 'একবার পড়ে নাম ও তারিখ ঠিক করুন, তারপর কপি করুন বা Word ফাইল নামান।' } },
  ],
  listHeading: { en: 'Parts of an application letter, in order', bn: 'আবেদনপত্রের অংশ, ক্রম অনুযায়ী' },
  list: [
    { en: 'Date and the recipient’s title and address', bn: 'তারিখ এবং প্রাপকের পদবি ও ঠিকানা' },
    { en: 'Subject: the post you apply for, in one line', bn: 'বিষয়: কোন পদে আবেদন, এক লাইনে' },
    { en: 'Salutation, such as “Sir” or “Dear Sir/Madam”', bn: 'সম্বোধন, যেমন “জনাব” বা “Dear Sir/Madam”' },
    { en: 'Body: where you saw the circular, your qualification, why you fit', bn: 'মূল অংশ: বিজ্ঞপ্তি কোথায় দেখেছেন, আপনার যোগ্যতা, কেন উপযুক্ত' },
    { en: 'Enclosures: CV, certificates, photo and other papers the circular asks for', bn: 'সংযুক্তি: সিভি, সনদ, ছবি ও বিজ্ঞপ্তিতে চাওয়া অন্য কাগজ' },
    { en: 'Closing with your name, address and mobile number', bn: 'শেষে আপনার নাম, ঠিকানা ও মোবাইল নম্বর' },
  ],
  tipsHeading: { en: 'Government and private job letters', bn: 'সরকারি ও বেসরকারি চাকরির চিঠি' },
  tips: [
    { en: 'Government circulars often fix the form and the papers. Follow the circular first; use the letter to match its wording.', bn: 'সরকারি বিজ্ঞপ্তিতে অনেক সময় ফর্ম ও কাগজ বলা থাকে। আগে বিজ্ঞপ্তি মানুন; চিঠিতে তার ভাষার সাথে মিল রাখুন।' },
    { en: 'Private employers usually want a short email or cover letter with your CV. Keep it to one page.', bn: 'বেসরকারি নিয়োগকর্তা সাধারণত সিভির সাথে ছোট ইমেইল বা কভার লেটার চান। এক পাতার মধ্যে রাখুন।' },
    { en: 'Do not copy a sample word for word. Change the post, qualification and reasons to your own.', bn: 'নমুনা হুবহু টুকবেন না। পদ, যোগ্যতা ও কারণ নিজের মতো বদলে নিন।' },
  ],
  faq: [
    { q: { en: 'How do I write a job application letter in Bangla?', bn: 'বাংলায় চাকরির আবেদনপত্র কীভাবে লিখব?' }, a: { en: 'Choose Bangla in the generator, fill the short form and edit the result. It follows the usual order: date, address, subject, salutation, body, enclosures and closing.', bn: 'জেনারেটরে বাংলা বেছে ছোট ফর্ম পূরণ করুন এবং ফলাফল এডিট করুন। এতে প্রচলিত ক্রম থাকে: তারিখ, ঠিকানা, বিষয়, সম্বোধন, মূল অংশ, সংযুক্তি ও সমাপ্তি।' } },
    { q: { en: 'Can I download the letter as a Word file?', bn: 'চিঠি কি Word ফাইলে নামানো যায়?' }, a: { en: 'Yes. You can copy the text or download it as a Word file and edit it further.', bn: 'হ্যাঁ। টেক্সট কপি করা বা Word ফাইলে নামিয়ে আরও এডিট করা যায়।' } },
    { q: { en: 'Is it free? Is my information saved?', bn: 'এটি কি ফ্রি? আমার তথ্য কি জমা হয়?' }, a: { en: 'It is free and needs no sign-up. The letter is made in your browser.', bn: 'ফ্রি এবং সাইন-আপ লাগে না। চিঠি আপনার ব্রাউজারেই তৈরি হয়।' } },
    { q: { en: 'What is the difference between an application letter and a cover letter?', bn: 'আবেদনপত্র আর কভার লেটারের পার্থক্য কী?' }, a: { en: 'They do the same job. “Application letter” is the common term for government and traditional jobs; “cover letter” is common with a CV for private and international jobs.', bn: 'কাজ একই। সরকারি ও প্রচলিত চাকরিতে “আবেদনপত্র” বেশি বলা হয়; বেসরকারি ও আন্তর্জাতিক চাকরিতে সিভির সাথে “কভার লেটার” বেশি চলে।' } },
  ],
  related: [
    { href: '/blog/chakrir-dorkhasto', label: { en: 'Guide: how to write a job application (দরখাস্ত)', bn: 'গাইড: চাকরির দরখাস্ত লেখার নিয়ম' } },
    { href: '/blog/cover-letter', label: { en: 'Guide: cover letter', bn: 'গাইড: কভার লেটার লেখার নিয়ম' } },
    { href: '/blog/job-application-email', label: { en: 'Guide: applying by email', bn: 'গাইড: ইমেইলে চাকরির আবেদন' } },
    { href: '/tools/cv-checker', label: { en: 'Free CV checker', bn: 'ফ্রি সিভি চেকার' } },
    { href: '/builder', label: { en: 'Free CV builder', bn: 'ফ্রি সিভি বিল্ডার' } },
    { href: '/tools/photo-signature-resizer', label: { en: 'Photo and signature resizer', bn: 'ছবি ও স্বাক্ষর রিসাইজার' } },
  ],
};

export const JOB_MATCH_GUIDE: ToolGuideData = {
  path: '/tools/job-match',
  answer: {
    en: 'Paste a job ad and your CV and the tool lists the skills and key words the ad asks for, marks which ones your CV already shows, and checks hard requirements such as years of experience and degree. Add the missing ones only if they are true. It is a keyword guide, not a hiring verdict.',
    bn: 'চাকরির বিজ্ঞাপন ও আপনার সিভি পেস্ট করলে টুল দেখায় বিজ্ঞাপন কোন দক্ষতা ও মূল শব্দ চেয়েছে, তার কোনগুলো আপনার সিভিতে আছে, এবং অভিজ্ঞতার বছর ও ডিগ্রির মতো শর্ত মিলছে কি না। যা বাদ পড়েছে তা সত্য হলেই যোগ করুন। এটি কীওয়ার্ডের দিকনির্দেশ, নিয়োগের রায় নয়।',
  },
  stepsHeading: { en: 'How to match your CV to a job description', bn: 'চাকরির বিজ্ঞাপনের সাথে সিভি মেলানোর নিয়ম' },
  steps: [
    { title: { en: 'Paste the job ad', bn: 'বিজ্ঞাপন পেস্ট করুন' }, body: { en: 'Copy the full circular, including the requirements part. Bangla and English ads both work.', bn: 'পুরো বিজ্ঞপ্তি কপি করুন, যোগ্যতার অংশসহ। বাংলা ও ইংরেজি দুই ধরনের বিজ্ঞাপনই চলে।' } },
    { title: { en: 'Paste your CV text', bn: 'সিভির লেখা পেস্ট করুন' }, body: { en: 'Paste the text of your CV in the second box.', bn: 'দ্বিতীয় বাক্সে আপনার সিভির লেখা পেস্ট করুন।' } },
    { title: { en: 'Read the missing words', bn: 'বাদ পড়া শব্দ দেখুন' }, body: { en: 'Words the ad lists as must-haves are marked with a star. Decide which of them you can honestly claim.', bn: 'বিজ্ঞাপন যেগুলোকে বাধ্যতামূলক বলেছে সেগুলোতে ★ চিহ্ন থাকে। কোনগুলো আপনি সৎভাবে দাবি করতে পারেন ঠিক করুন।' } },
    { title: { en: 'Edit the CV for that job', bn: 'ওই চাকরির জন্য সিভি এডিট করুন' }, body: { en: 'Add true skills and tools to your summary, skills and experience, then save a version for this application.', bn: 'সত্য দক্ষতা ও টুল সামারি, স্কিল ও অভিজ্ঞতায় যোগ করে এই আবেদনের জন্য আলাদা সংস্করণ রাখুন।' } },
  ],
  listHeading: { en: 'What the match checks', bn: 'ম্যাচ চেকার কী দেখে' },
  list: [
    { en: 'Skills and tools named in the ad, in English and Bangla', bn: 'বিজ্ঞাপনে উল্লেখ করা দক্ষতা ও টুল, ইংরেজি ও বাংলায়' },
    { en: 'Which of them appear in your CV, and which do not', bn: 'এর মধ্যে কোনগুলো আপনার সিভিতে আছে, কোনগুলো নেই' },
    { en: 'Years of experience and degree level the ad asks for', bn: 'বিজ্ঞাপনে চাওয়া অভিজ্ঞতার বছর ও ডিগ্রির স্তর' },
    { en: 'A match score out of 100, weighted by how the ad lists each word', bn: 'বিজ্ঞাপনে শব্দটি কীভাবে এসেছে তার ওজনসহ ১০০-এর মধ্যে ম্যাচ স্কোর' },
    { en: 'Must-have requirements (marked with a star) vs nice-to-have skills', bn: 'বাধ্যতামূলক শর্ত (★ চিহ্নিত) বনাম অতিরিক্ত বা সহায়ক দক্ষতা' },
    { en: 'Actionable wording suggestions so you can place true skills in Summary and Experience', bn: 'সামারি ও অভিজ্ঞতায় সত্যিকারের দক্ষতাগুলো সঠিকভাবে বসানোর দিকনির্দেশ' },
  ],
  tipsHeading: { en: 'Use it honestly', bn: 'সততার সাথে ব্যবহার করুন' },
  tips: [
    { en: 'Add a missing word only if you really have that skill. Interviewers ask about what is on the CV.', bn: 'বাদ পড়া শব্দ তখনই যোগ করুন যখন সেই দক্ষতা সত্যিই আছে। ইন্টারভিউতে সিভির বিষয়েই প্রশ্ন হয়।' },
    { en: 'Keep one main CV and make a short edited copy for each job.', bn: 'একটি মূল সিভি রাখুন এবং প্রতিটি চাকরির জন্য ছোট এডিট করা কপি বানান।' },
    { en: 'Similar words with different endings may be counted separately, so read the list, not just the score.', bn: 'একই শব্দের ভিন্ন রূপ আলাদা গণ্য হতে পারে, তাই শুধু স্কোর নয়, তালিকাও পড়ুন।' },
    { en: 'Place key skills inside bullet points with real results rather than stuffing a long list at the bottom.', bn: 'নিচে লম্বা তালিকা না বসিয়ে অভিজ্ঞতার বুলেট পয়েন্টের ভেতরে ফলাফলসহ মূল দক্ষতাগুলো লিখুন।' },
    { en: 'For BDJobs or corporate ATS portals, aim for 65%–80% honest keyword coverage rather than chasing 100%.', bn: 'বিডিজবস বা কর্পোরেট ATS পোর্টালে ১০০% তাড়া না করে ৬৫%–৮০% সৎ কী-ওয়ার্ড মিল রাখাই যথেষ্ট।' },
  ],
  faq: [
    { q: { en: 'How do I match my CV to a job description?', bn: 'চাকরির বিজ্ঞাপনের সাথে সিভি কীভাবে মেলাব?' }, a: { en: 'Paste the ad and your CV here, then add the skills and tools you truly have that your CV does not yet show.', bn: 'এখানে বিজ্ঞাপন ও সিভি পেস্ট করুন, তারপর আপনার যে দক্ষতা ও টুল সিভিতে এখনও দেখানো নেই অথচ সত্যিই আছে, সেগুলো যোগ করুন।' } },
    { q: { en: 'Does it work with Bangla job ads?', bn: 'বাংলা বিজ্ঞাপনে কি কাজ করে?' }, a: { en: 'Yes, it reads skills written in Bangla or English in the ad.', bn: 'হ্যাঁ, বিজ্ঞাপনে বাংলা বা ইংরেজিতে লেখা দক্ষতা পড়তে পারে।' } },
    { q: { en: 'Is my CV sent anywhere?', bn: 'আমার সিভি কি কোথাও যায়?' }, a: { en: 'No. The matching runs in your browser and nothing is sent to a server.', bn: 'না। মেলানোর কাজ আপনার ব্রাউজারেই হয়, সার্ভারে কিছু যায় না।' } },
    { q: { en: 'Will a high match score get me the job?', bn: 'বেশি ম্যাচ স্কোর মানেই কি চাকরি?' }, a: { en: 'No. It shows how well your wording covers the ad. Employers also look at experience, results and the interview.', bn: 'না। এটি দেখায় আপনার লেখা বিজ্ঞাপনের কতটা কভার করছে। নিয়োগকর্তা অভিজ্ঞতা, ফলাফল ও ইন্টারভিউও দেখেন।' } },
    { q: { en: 'What is a good CV match score before applying?', bn: 'আবেদনের আগে ভালো ম্যাচ স্কোর কত হওয়া উচিত?' }, a: { en: 'If you meet the degree and experience requirements and reach 65% or higher honestly, your CV is usually well aligned with the circular.', bn: 'ডিগ্রি ও অভিজ্ঞতার শর্ত পূরণ করে সৎভাবে ৬৫% বা তার বেশি স্কোর হলে সাধারণত আপনার সিভি বিজ্ঞপ্তির সাথে ভালোভাবে মানানসই।' } },
  ],
  related: [
    { href: '/blog/cv-lekhar-niyom', label: { en: 'Guide: how to write a CV', bn: 'গাইড: সিভি লেখার নিয়ম' } },
    { href: '/tools/cv-checker', label: { en: 'Free CV checker', bn: 'ফ্রি সিভি চেকার' } },
    { href: '/builder', label: { en: 'Edit in the CV builder', bn: 'সিভি বিল্ডারে এডিট করুন' } },
    { href: '/tools/application-letter', label: { en: 'Application letter generator', bn: 'আবেদনপত্র জেনারেটর' } },
  ],
};

export const SCAM_SHIELD_GUIDE: ToolGuideData = {
  path: '/tools/scam-shield',
  answer: {
    en: 'To check whether a job circular is fake, look for the common warning signs: money asked first, bKash or Nagad payment, no interview, contact only by Gmail or WhatsApp, unusually high pay, an overseas job without a recruiting licence (RL) number, and requests for OTP or NID by message. Paste the text here and the tool lists the signs it finds. It only warns; it cannot prove a job real or fake.',
    bn: 'চাকরির বিজ্ঞপ্তি ভুয়া কি না বুঝতে সাধারণ সতর্কতার চিহ্নগুলো দেখুন: আগে টাকা চাওয়া, বিকাশ/নগদে পেমেন্ট, ইন্টারভিউ ছাড়া চাকরি, শুধু জিমেইল বা হোয়াটসঅ্যাপে যোগাযোগ, অস্বাভাবিক বেতন, রিক্রুটিং লাইসেন্স (RL) নম্বরহীন বিদেশের চাকরি, এবং মেসেজে OTP বা NID চাওয়া। লেখাটি এখানে পেস্ট করলে টুল যে চিহ্নগুলো পায় তার তালিকা দেয়। এটি শুধু সতর্ক করে; কোনো চাকরি আসল বা ভুয়া তা প্রমাণ করতে পারে না।',
  },
  stepsHeading: { en: 'How to check a job circular before you apply', bn: 'আবেদনের আগে বিজ্ঞপ্তি যাচাইয়ের নিয়ম' },
  steps: [
    { title: { en: 'Paste the circular or message', bn: 'বিজ্ঞপ্তি বা মেসেজ পেস্ট করুন' }, body: { en: 'Copy the whole text, including phone numbers and payment lines. It stays in your browser.', bn: 'ফোন নম্বর ও পেমেন্টের লাইনসহ পুরো লেখা কপি করুন। এটি আপনার ব্রাউজারেই থাকে।' } },
    { title: { en: 'Read the red flags', bn: 'লাল পতাকাগুলো পড়ুন' }, body: { en: 'Each flag shows the words that triggered it and why it matters.', bn: 'প্রতিটি পতাকায় কোন শব্দ থেকে তা এসেছে এবং কেন গুরুত্বপূর্ণ তা দেখানো হয়।' } },
    { title: { en: 'Verify on the official site', bn: 'অফিসিয়াল সাইটে যাচাই করুন' }, body: { en: 'Find the employer’s own website or the agency’s listing yourself. Do not use links or numbers from the message.', bn: 'নিয়োগকর্তার নিজস্ব ওয়েবসাইট বা এজেন্সির তালিকা নিজে খুঁজে দেখুন। মেসেজের লিংক বা নম্বর ব্যবহার করবেন না।' } },
    { title: { en: 'Pay nothing until it is confirmed', bn: 'নিশ্চিত না হওয়া পর্যন্ত টাকা দেবেন না' }, body: { en: 'A real employer does not ask for a fee to give you a job. Stop if money, OTP or card details are asked.', bn: 'আসল নিয়োগকর্তা চাকরি দিতে ফি চান না। টাকা, OTP বা কার্ডের তথ্য চাইলে থামুন।' } },
  ],
  listHeading: { en: 'Warning signs this tool looks for', bn: 'এই টুল যেসব সতর্কতার চিহ্ন খোঁজে' },
  list: [
    { en: 'Asks you to pay money first, or mentions an application fee', bn: 'আগে টাকা চাওয়া বা আবেদন ফির কথা' },
    { en: 'Asks for mobile-money payment (bKash, Nagad, Rocket)', bn: 'মোবাইল ব্যাংকিংয়ে (বিকাশ, নগদ, রকেট) টাকা চাওয়া' },
    { en: 'Only Gmail, WhatsApp or inbox contact', bn: 'শুধু জিমেইল, হোয়াটসঅ্যাপ বা ইনবক্সে যোগাযোগ' },
    { en: 'No interview, a guaranteed job, or unusually high pay for simple work', bn: 'ইন্টারভিউ ছাড়া বা নিশ্চিত চাকরি, অথবা সহজ কাজে অস্বাভাবিক বেতন' },
    { en: 'Office jobs in Cambodia, Laos, Myanmar, Vietnam or Thailand, and countries under warning', bn: 'কম্বোডিয়া, লাওস, মিয়ানমার, ভিয়েতনাম বা থাইল্যান্ডে অফিসের চাকরি এবং সতর্কতাভুক্ত দেশ' },
    { en: 'Overseas job ad with no RL number, or a visa promise with no licence number', bn: 'RL নম্বরহীন বিদেশের চাকরির বিজ্ঞাপন, বা লাইসেন্স নম্বর ছাড়া ভিসার নিশ্চয়তা' },
    { en: 'Asks for OTP, PIN, card details, passport, NID or bank details by message', bn: 'মেসেজে OTP, পিন, কার্ড, পাসপোর্ট, NID বা ব্যাংকের তথ্য চাওয়া' },
    { en: 'Uses a government or well-known name, or pushes you to hurry', bn: 'সরকারি বা পরিচিত প্রতিষ্ঠানের নাম ব্যবহার, অথবা তাড়াহুড়োর চাপ' },
  ],
  tipsHeading: { en: 'Limits to remember', bn: 'যা মনে রাখবেন' },
  tips: [
    { en: 'No flags found does not mean the job is real. Scams can look proper, even with official-looking papers. Always verify on the official website.', bn: 'কোনো পতাকা না পাওয়া মানে চাকরি আসল, তা নয়। প্রতারণা দেখতে ঠিকঠাক হতে পারে, এমনকি সরকারি-মতো কাগজসহও। সবসময় অফিসিয়াল ওয়েবসাইটে যাচাই করুন।' },
    { en: 'If you have already paid or shared OTP or card details, contact your bank or mobile-money provider at once and report it to the police.', bn: 'টাকা দিয়ে ফেললে বা OTP/কার্ডের তথ্য দিলে এখনই ব্যাংক বা মোবাইল ব্যাংকিং প্রতিষ্ঠানকে জানান এবং পুলিশে অভিযোগ করুন।' },
  ],
  faq: [
    { q: { en: 'How can I tell if a job circular is fake?', bn: 'কীভাবে বুঝব চাকরির বিজ্ঞপ্তি ভুয়া?' }, a: { en: 'Check for money asked first, payment by bKash, no interview, contact only by Gmail or WhatsApp, and unusually high pay. Then verify the employer on its own official website.', bn: 'আগে টাকা চাওয়া, বিকাশে পেমেন্ট, ইন্টারভিউ ছাড়া চাকরি, শুধু জিমেইল বা হোয়াটসঅ্যাপে যোগাযোগ ও অস্বাভাবিক বেতন দেখুন। তারপর নিয়োগকর্তাকে তাদের নিজস্ব অফিসিয়াল ওয়েবসাইটে যাচাই করুন।' } },
    { q: { en: 'What is an RL number for overseas jobs?', bn: 'বিদেশের চাকরিতে RL নম্বর কী?' }, a: { en: 'RL stands for recruiting licence. A genuine recruiting agency for overseas work shows its licence number; check it against the official list before paying anything.', bn: 'RL মানে রিক্রুটিং লাইসেন্স। বিদেশে কর্মী পাঠানোর বৈধ এজেন্সি লাইসেন্স নম্বর দেখায়; কিছু দেওয়ার আগে অফিসিয়াল তালিকার সাথে মিলিয়ে নিন।' } },
    { q: { en: 'Is the text I paste sent to you?', bn: 'আমি যে লেখা পেস্ট করি তা কি আপনাদের কাছে যায়?' }, a: { en: 'No. The check runs in your browser and the text is not sent anywhere.', bn: 'না। যাচাই আপনার ব্রাউজারেই চলে, লেখা কোথাও পাঠানো হয় না।' } },
    { q: { en: 'Can this tool say a job is genuine?', bn: 'এই টুল কি বলতে পারে চাকরি আসল?' }, a: { en: 'No. It only points out warning signs. Always confirm with the employer or agency through official channels.', bn: 'না। এটি শুধু সতর্কতার চিহ্ন দেখায়। সবসময় অফিসিয়াল মাধ্যমে নিয়োগকর্তা বা এজেন্সির সাথে নিশ্চিত হোন।' } },
  ],
  related: [
    { href: '/tools/cv-checker', label: { en: 'Free CV checker', bn: 'ফ্রি সিভি চেকার' } },
    { href: '/tools/job-match', label: { en: 'CV vs job ad match', bn: 'সিভি বনাম বিজ্ঞাপন ম্যাচ' } },
    { href: '/tools', label: { en: 'All free tools', bn: 'সব ফ্রি টুল' } },
  ],
};

export const TOOL_GUIDES: Record<string, ToolGuideData> = {
  [CV_CHECKER_GUIDE.path]: CV_CHECKER_GUIDE,
  [LETTER_TOOL_GUIDE.path]: LETTER_TOOL_GUIDE,
  [JOB_MATCH_GUIDE.path]: JOB_MATCH_GUIDE,
  [SCAM_SHIELD_GUIDE.path]: SCAM_SHIELD_GUIDE,
};

/** Hub page: what each tool is for, so a searcher can choose. */
export const HUB_INTRO: Bi = {
  en: 'HereWeGrow has free tools for job applications in Bangladesh: a CV builder, a CV checker with an ATS-style score, a photo and signature resizer for government job forms, a passport size photo maker, a professional CV photo maker, an application letter generator, a CV vs job ad match checker and a fake job checker. All are free, need no sign-up and run in your browser.',
  bn: 'বাংলাদেশে চাকরির আবেদনের জন্য HereWeGrow-এ ফ্রি টুল আছে: সিভি বিল্ডার, ATS-ধাঁচের স্কোরসহ সিভি চেকার, সরকারি চাকরির ফর্মের জন্য ছবি ও স্বাক্ষর রিসাইজার, পাসপোর্ট সাইজ ছবি মেকার, সিভির জন্য পেশাদার ছবি, আবেদনপত্র জেনারেটর, সিভি বনাম বিজ্ঞাপন ম্যাচ চেকার এবং ভুয়া চাকরির বিজ্ঞপ্তি চেকার। সবগুলো ফ্রি, সাইন-আপ ছাড়া এবং আপনার ব্রাউজারেই চলে।',
};

export const HUB_CHOOSER_HEADING: Bi = { en: 'Which tool do you need?', bn: 'কোন টুল দরকার?' };
export const HUB_CHOOSER: { need: Bi; href: string; tool: Bi }[] = [
  { need: { en: 'I need a CV', bn: 'আমার একটি সিভি দরকার' }, href: '/builder', tool: { en: 'CV builder', bn: 'সিভি বিল্ডার' } },
  { need: { en: 'I want to know if my CV is good enough', bn: 'আমার সিভি কেমন জানতে চাই' }, href: '/tools/cv-checker', tool: { en: 'CV checker', bn: 'সিভি চেকার' } },
  { need: { en: 'I am applying to one specific job', bn: 'আমি নির্দিষ্ট একটি চাকরিতে আবেদন করছি' }, href: '/tools/job-match', tool: { en: 'CV vs job ad match', bn: 'সিভি বনাম বিজ্ঞাপন ম্যাচ' } },
  { need: { en: 'My government job form needs a photo and signature size', bn: 'সরকারি চাকরির ফর্মে ছবি ও স্বাক্ষরের মাপ লাগবে' }, href: '/tools/photo-signature-resizer', tool: { en: 'Photo and signature resizer', bn: 'ছবি ও স্বাক্ষর রিসাইজার' } },
  { need: { en: 'I need a passport size or stamp size photo', bn: 'পাসপোর্ট বা স্ট্যাম্প সাইজ ছবি লাগবে' }, href: '/tools/passport-size-photo-maker', tool: { en: 'Passport size photo maker', bn: 'পাসপোর্ট সাইজ ছবি মেকার' } },
  { need: { en: 'I need a neat photo for my CV', bn: 'সিভির জন্য ভালো ছবি লাগবে' }, href: '/tools/professional-cv-photo', tool: { en: 'Professional CV photo', bn: 'সিভির জন্য পেশাদার ছবি' } },
  { need: { en: 'I have to write an application letter', bn: 'আবেদনপত্র লিখতে হবে' }, href: '/tools/application-letter', tool: { en: 'Application letter generator', bn: 'আবেদনপত্র জেনারেটর' } },
  { need: { en: 'I am not sure a job offer is real', bn: 'একটি চাকরির অফার আসল কি না নিশ্চিত নই' }, href: '/tools/scam-shield', tool: { en: 'Fake job checker', bn: 'ভুয়া চাকরির বিজ্ঞপ্তি চেকার' } },
];

export const HUB_FAQ: ToolFaq[] = [
  { q: { en: 'Are these tools really free?', bn: 'এই টুলগুলো কি সত্যিই ফ্রি?' }, a: { en: 'Yes. You can use them without paying or signing up. Paid CV writing and templates are separate and optional.', bn: 'হ্যাঁ, টাকা বা সাইন-আপ ছাড়াই ব্যবহার করা যায়। পেইড সিভি রাইটিং ও টেমপ্লেট আলাদা ও ঐচ্ছিক।' } },
  { q: { en: 'Are my files uploaded to your server?', bn: 'আমার ফাইল কি আপনাদের সার্ভারে আপলোড হয়?' }, a: { en: 'The CV checker, photo tools, job match and fake job checker run in your browser, so your files and text stay on your device.', bn: 'সিভি চেকার, ছবির টুল, জব-ম্যাচ ও ভুয়া-বিজ্ঞপ্তি চেকার আপনার ব্রাউজারেই চলে, তাই ফাইল ও লেখা আপনার ডিভাইসেই থাকে।' } },
  { q: { en: 'Which tool should I use for the Teletalk job form photo?', bn: 'টেলিটক চাকরির ফর্মের ছবির জন্য কোন টুল?' }, a: { en: 'Use the photo and signature resizer. It has presets for the commonly used 300×300 photo and 300×80 signature; check your own circular for the exact size.', bn: 'ছবি ও স্বাক্ষর রিসাইজার ব্যবহার করুন। এতে প্রচলিত ৩০০×৩০০ ছবি ও ৩০০×৮০ স্বাক্ষরের প্রিসেট আছে; সঠিক মাপ নিজের বিজ্ঞপ্তিতে মিলিয়ে নিন।' } },
  { q: { en: 'Do I need an account?', bn: 'অ্যাকাউন্ট লাগবে কি?' }, a: { en: 'No account is needed to use the free tools.', bn: 'ফ্রি টুল ব্যবহারে অ্যাকাউন্ট লাগে না।' } },
];

export const HUB_PATH = '/tools';

/** The tools on the hub: one list for the page cards and the prerendered HTML. */
export const HUB_TOOLS: { href: string; name: Bi; body: Bi; cta: Bi; guide?: { href: string; label: Bi } }[] = [
  { href: '/builder', name: { en: 'CV builder', bn: 'সিভি বিল্ডার' }, body: { en: `Fill in a simple form, choose from ${DESIGN_LIST.length} designs (${FREE_DESIGN_COUNT} free) and download a PDF. Saved on your device.`, bn: `সহজ ফর্ম পূরণ করুন, ${bnD(DESIGN_LIST.length)}টি ডিজাইন থেকে বেছে নিন (${bnD(FREE_DESIGN_COUNT)}টি ফ্রি), PDF ডাউনলোড করুন। আপনার ডিভাইসেই সেভ থাকে।`, }, cta: { en: 'Build my CV', bn: 'সিভি বানান' } },
  { href: '/tools/cv-checker', name: { en: 'CV checker', bn: 'সিভি চেকার' }, body: { en: 'Upload your CV as a PDF and get a score out of 100, with the exact fixes for ATS software and recruiters.', bn: 'PDF সিভি আপলোড করে ১০০-এর মধ্যে স্কোর পান, সাথে ATS সফটওয়্যার ও রিক্রুটারের জন্য নির্দিষ্ট সংশোধন।', }, cta: { en: 'Check my CV', bn: 'সিভি চেক করুন' }, guide: { href: '/blog/free-resume-checker', label: { en: 'Read: check your CV for free', bn: 'পড়ুন: ফ্রিতে সিভি চেক' } } },
  { href: '/tools/photo-signature-resizer', name: { en: 'Photo and signature resizer', bn: 'ছবি ও স্বাক্ষর রিসাইজার' }, body: { en: 'Photo 300×300 and signature 300×80 for government job forms, plus passport size, stamp size and KB targets. Runs in your browser.', bn: 'সরকারি চাকরির ফর্মের জন্য ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০, সাথে পাসপোর্ট সাইজ, স্ট্যাম্প সাইজ ও KB লক্ষ্য। ব্রাউজারেই চলে।', }, cta: { en: 'Resize a photo', bn: 'ছবি রিসাইজ করুন' }, guide: { href: '/blog/photo-signature-size', label: { en: 'Read: photo and signature size', bn: 'পড়ুন: ছবি ও স্বাক্ষরের সাইজ' } } },
  { href: '/tools/passport-size-photo-maker', name: { en: 'Passport size photo maker', bn: 'পাসপোর্ট সাইজ ছবি মেকার' }, body: { en: 'Make a passport size (35×45 mm), stamp size or 2×2 inch photo from any picture. Free, in your browser, nothing is uploaded.', bn: 'যেকোনো ছবি থেকে পাসপোর্ট সাইজ (৩৫×৪৫ মিমি), স্ট্যাম্প সাইজ বা ২×২ ইঞ্চি ছবি বানান। ফ্রি, ব্রাউজারেই চলে, আপলোড হয় না।' }, cta: { en: 'Make a passport photo', bn: 'পাসপোর্ট ছবি বানান' } },
  { href: '/tools/professional-cv-photo', name: { en: 'Professional CV photo', bn: 'সিভির জন্য পেশাদার ছবি' }, body: { en: 'Remove the background, put your photo on white or a light colour and frame head and shoulders. Free, runs in your browser, nothing is uploaded.', bn: 'ব্যাকগ্রাউন্ড সরিয়ে সাদা বা হালকা রং বসান এবং মাথা-কাঁধ ফ্রেমে সাজান। ফ্রি, ব্রাউজারেই চলে, ছবি আপলোড হয় না।', }, cta: { en: 'Make a CV photo', bn: 'সিভির ছবি বানান' } },
  { href: '/tools/application-letter', name: { en: 'Application letter generator', bn: 'আবেদনপত্র জেনারেটর' }, body: { en: 'A neat application letter for a government or private job, in Bangla or English. Edit, copy or download as Word.', bn: 'সরকারি বা বেসরকারি চাকরির গোছানো আবেদনপত্র, বাংলা বা ইংরেজিতে। এডিট, কপি বা Word-এ ডাউনলোড করুন।', }, cta: { en: 'Write a letter', bn: 'চিঠি লিখুন' }, guide: { href: '/blog/chakrir-dorkhasto', label: { en: 'Read: how to write a job application', bn: 'পড়ুন: দরখাস্ত লেখার নিয়ম' } } },
  { href: '/tools/job-match', name: { en: 'CV vs job ad match', bn: 'সিভি বনাম বিজ্ঞাপন ম্যাচ' }, body: { en: 'Paste a job ad and your CV. See which key words your CV is missing before you apply.', bn: 'চাকরির বিজ্ঞাপন ও সিভি দিন। আবেদনের আগে দেখুন সিভিতে কোন মূল শব্দ বাদ পড়েছে।', }, cta: { en: 'Check the match', bn: 'ম্যাচ দেখুন' } },
  { href: '/tools/scam-shield', name: { en: 'Fake job checker', bn: 'ভুয়া চাকরির বিজ্ঞপ্তি চেকার' }, body: { en: 'Paste a job circular or message. See red flags like fees, bKash payments, no interview and risky countries.', bn: 'চাকরির বিজ্ঞপ্তি বা মেসেজ পেস্ট করুন। ফি, বিকাশে টাকা, ইন্টারভিউ ছাড়া চাকরি ও ঝুঁকিপূর্ণ দেশের মতো লাল পতাকা দেখুন।', }, cta: { en: 'Check a job offer', bn: 'অফার চেক করুন' } },
];
