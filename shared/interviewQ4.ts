// Interview questions, part 4: IT, RMG / Merchandising, Teaching, and Online/Video interviews.
// Sample answers are TEMPLATES ([brackets] = the candidate's own facts).

import { ANY_LEVEL, ANY_SECTOR, type InterviewQ } from './interviewTypes';

export const Q_SECTOR: InterviewQ[] = [
  {
    id: 'it-explain-project',
    sectors: ['it'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'Walk me through a software project you built', bn: 'আপনার তৈরি একটি সফটওয়্যার প্রজেক্ট সম্পর্কে বিস্তারিত বলুন' },
    why: {
      en: 'IT interviewers want to know if you actually wrote the code, why you chose the stack, and how you solved a real bug or bottleneck.',
      bn: 'আইটি ইন্টারভিউয়াররা জানতে চান কোডটি আপনি নিজে লিখেছেন কি না, কেন এই টেকনোলজি বেছে নিয়েছেন এবং বাস্তব কোনো বাগ বা সমস্যা কীভাবে সমাধান করেছেন।',
    },
    how: {
      en: 'Cover four points in 90 seconds: what problem it solves, your tech stack, your exact contribution (if a team project), and one tough bug you fixed.',
      bn: '৯০ সেকেন্ডে চারটি বিষয় বলুন: এটি কী সমস্যার সমাধান করে, কোন টেক স্ট্যাক ব্যবহার করেছেন, আপনার নিজের অংশ (টিম হলে), এবং একটি কঠিন বাগ কীভাবে ঠিক করেছেন।',
    },
    sample: {
      en: 'I built [project name] using [stack] to solve [problem]. My responsibility was [backend/frontend/API]. The hardest bug was [issue], which I debugged by [method] and fixed by [solution].',
      bn: 'আমি [সমস্যা] সমাধানের জন্য [টেক স্ট্যাক] দিয়ে [প্রজেক্টের নাম] তৈরি করেছি। আমার দায়িত্ব ছিল [ফ্রন্টএন্ড/ব্যাকএন্ড/API]। সবচেয়ে কঠিন বাগ ছিল [সমস্যা], যা আমি [পদ্ধতি] দিয়ে খুঁজে বের করে [সমাধান] করেছি।',
    },
    mistakes: [
      { en: 'Listing frameworks without explaining why you chose them.', bn: 'কেন ফ্রেমওয়ার্কটি ব্যবহার করেছেন তা না বলে শুধু নাম বলে যাওয়া।' },
      { en: 'Not being able to explain a line of code in your own GitHub repo.', bn: 'নিজের গিটহাব প্রজেক্টের কোড ব্যাখ্যা করতে না পারা।' },
    ],
    followUps: [
      { en: 'How would you scale this if traffic grew 10x?', bn: 'ট্রাফিক ১০ গুণ বাড়লে কীভাবে স্কেল করবেন?' },
      { en: 'What trade-off did you make in the database schema?', bn: 'ডাটাবেজ ডিজাইনে কী ধরনের ট্রেড-অফ করেছেন?' },
    ],
  },
  {
    id: 'it-debug-unknown-error',
    sectors: ['it'],
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'Production breaks and you have never seen the error before. What do you do?', bn: 'প্রোডাকশনে অজানা এরর এসেছে যা আগে দেখেননি। আপনি কী করবেন?' },
    why: {
      en: 'They test your debugging process and composure—not whether you know every error by heart.',
      bn: 'তারা আপনার ডিবাগিং প্রক্রিয়া ও ধৈর্য পরীক্ষা করেন—সব এরর মুখস্থ আছে কি না তা নয়।',
    },
    how: {
      en: 'Walk through a calm sequence: check logs/monitoring, reproduce safely, isolate recent changes/deploys, search docs/issues, and communicate status to the team.',
      bn: 'শান্ত ধাপ বলুন: লগ ও মনিটরিং দেখা, নিরাপদে রিপ্রডিউস করা, সাম্প্রতিক পরিবর্তন আলাদা করে দেখা, ডক্স খোঁজা এবং টিমকে আপডেট দেওয়া।',
    },
    sample: {
      en: 'First I check the error logs and recent deployments to see what changed. Next I try to reproduce it in staging, isolate the failing component, and check official docs. If user impact is high, I update the team lead and roll back if needed.',
      bn: 'প্রথমে লগ ও সাম্প্রতিক ডিপ্লয়মেন্ট দেখি কী বদলেছে। এরপর স্টেজিংয়ে সমস্যাটি রিপ্রডিউস করে নির্দিষ্ট অংশ আলাদা করি। প্রভাব বেশি হলে টিম লিডকে জানিয়ে প্রয়োজনে রোলব্যাক করি।',
    },
    mistakes: [
      { en: 'Guessing blindly on production without checking logs.', bn: 'লগ না দেখেই প্রোডাকশনে আন্দাজে পরিবর্তন করা।' },
    ],
    followUps: [
      { en: 'How do you prevent the same bug from happening again?', bn: 'একই বাগ যেন আর না হয় সেজন্য কী করবেন?' },
    ],
  },
  {
    id: 'rmg-merchandiser-costing',
    sectors: ['rmg'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'How do you calculate garment costing (CM / FOB) and handle buyer price pressure?', bn: 'গার্মেন্টস কস্টিং (CM / FOB) কীভাবে হিসাব করেন এবং বায়ার দাম কমাতে চাইলে কী করেন?' },
    why: {
      en: 'In Bangladesh RMG merchandising, costing accuracy protects factory profit. They check if you understand the main cost components.',
      bn: 'বাংলাদেশের গার্মেন্টস মার্চেন্ডাইজিংয়ে সঠিক কস্টিং ফ্যাক্টরির লাভ রক্ষা করে। আপনি মূল খরচের অংশগুলো বোঝেন কি না তা দেখা হয়।',
    },
    how: {
      en: 'List the core elements (fabric consumption + wastage, trims/accessories, CM/making cost, wash/print, commercial/overhead) and explain how you negotiate fabric/trims or offer construction alternatives instead of blindly cutting margin.',
      bn: 'মূল অংশগুলো বলুন (ফেব্রিক কনজাম্পশন ও ওয়েস্টেজ, ট্রিমস/অ্যাক্সেসরিজ, CM, ওয়াশ/প্রিন্ট, কমার্শিয়াল) এবং লাভ না কমিয়ে কীভাবে ফেব্রিক বা ডিজাইনের বিকল্প প্রস্তাব দিয়ে বায়ারের সাথে নেগোশিয়েট করেন তা বলুন।',
    },
    sample: {
      en: 'I start with fabric consumption plus wastage, add trims, wash or print, CM, and commercial costs to reach FOB. If a buyer asks for a lower target price, I check if we can adjust GSM, trims, or order quantity rather than cutting factory margin blindly.',
      bn: 'প্রথমে ফেব্রিক কনজাম্পশন ও ওয়েস্টেজ, তারপর ট্রিমস, ওয়াশ/প্রিন্ট, CM ও কমার্শিয়াল খরচ যোগ করে FOB বের করি। বায়ার দাম কমাতে চাইলে ফ্যাক্টরির মার্জিন না কমিয়ে GSM, ট্রিমস বা অর্ডার পরিমাণে বিকল্প প্রস্তাব দিই।',
    },
    mistakes: [
      { en: 'Forgetting fabric wastage or wash/testing charges in costing.', bn: 'কস্টিংয়ে ফেব্রিক ওয়েস্টেজ বা ওয়াশ/টেস্টিং খরচ বাদ দেওয়া।' },
    ],
    followUps: [
      { en: 'What is the difference between a proto sample and a PP sample?', bn: 'প্রোটো স্যাম্পল আর পিপি (PP) স্যাম্পলের পার্থক্য কী?' },
    ],
  },
  {
    id: 'rmg-shipment-delay',
    sectors: ['rmg'],
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'A fabric supplier is late and your shipment date is at risk. What do you do?', bn: 'ফেব্রিক সাপ্লায়ার দেরি করছে এবং শিপমেন্ট তারিখ ঝুঁকিতে। আপনি কী করবেন?' },
    why: {
      en: 'Merchandisers live by T&A (Time and Action) calendars. They want proactive problem-solving, not hiding bad news.',
      bn: 'মার্চেন্ডাইজিংয়ে T&A ক্যালেন্ডার সবচেয়ে জরুরি। তারা দেখতে চান আপনি সমস্যা লুকান নাকি আগেই সমাধানের পথ খোঁজেন।',
    },
    how: {
      en: 'Show urgency: verify exact delay with the supplier, check if partial delivery or air-freighting a small batch helps, alert production planning early, and inform the buyer honestly with a revised plan.',
      bn: 'সাপ্লায়ারের কাছ থেকে আসল তারিখ নিশ্চিত করা, আংশিক ডেলিভারি সম্ভব কি না দেখা, প্রোডাকশন প্ল্যানিংকে আগে জানানো এবং বায়ারকে সমাধানসহ আপডেট দেওয়া।',
    },
    sample: {
      en: 'I would get a firm revised date from the supplier immediately, check if partial fabric can start cutting on line, coordinate with production planning for overtime or line adjustment, and update the buyer early with a realistic recovery plan.',
      bn: 'আমি সাপ্লায়ারের কাছ থেকে নিশ্চিত তারিখ নেব, আংশিক ফেব্রিক দিয়ে কাটিং শুরু করা যায় কি না দেখব, প্রোডাকশন প্ল্যানিংয়ের সাথে সমন্বয় করব এবং বায়ারকে আগেই বাস্তবসম্মত রিকভারি প্ল্যানসহ জানাব।',
    },
    mistakes: [
      { en: 'Waiting until the last week before telling the buyer or manager.', bn: 'শেষ সপ্তাহ পর্যন্ত বায়ার বা ম্যানেজারকে না জানিয়ে অপেক্ষা করা।' },
    ],
    followUps: [
      { en: 'What is a T&A calendar and how do you track it?', bn: 'T&A ক্যালেন্ডার কী এবং এটি কীভাবে ট্র্যাক করেন?' },
    ],
  },
  {
    id: 'teaching-demo-class',
    sectors: ['teaching'],
    type: 'technical',
    levels: ANY_LEVEL,
    q: { en: 'How do you keep a mixed-level classroom engaged during a lesson?', bn: 'ভিন্ন মানের শিক্ষার্থীদের নিয়ে একটি ক্লাস কীভাবে মনোযোগী রাখবেন?' },
    why: {
      en: 'Schools, colleges, and coaching centres look for classroom control, clarity, and empathy—not just subject knowledge.',
      bn: 'স্কুল, কলেজ ও কোচিং সেন্টার শুধু বিষয়জ্ঞান নয়, ক্লাসরুম নিয়ন্ত্রণ, স্পষ্টতা ও সহানুভূতি দেখে।',
    },
    how: {
      en: 'Describe a clear lesson structure: quick warm-up, simple core explanation with a real-life example, short pair/group activity, and checking understanding with weak and strong students alike.',
      bn: 'স্পষ্ট ক্লাস কাঠামো বলুন: ছোট ওয়ার্ম-আপ, বাস্তব উদাহরণসহ মূল ব্যাখ্যা, ছোট অ্যাক্টিভিটি এবং সব স্তরের শিক্ষার্থীর বোঝা যাচাই।',
    },
    sample: {
      en: 'I start with a 2-minute recap, explain the new concept using one everyday example, and then give a short exercise with two difficulty levels so struggling students build confidence while faster ones stay challenged.',
      bn: 'আমি ২ মিনিটের রিক্যাপ দিয়ে শুরু করি, দৈনন্দিন উদাহরণ দিয়ে নতুন বিষয় বোঝাই এবং দুই স্তরের ছোট অনুশীলনী দিই, যাতে দুর্বল শিক্ষার্থীরা আত্মবিশ্বাস পায় আর এগিয়ে থাকারাও ব্যস্ত থাকে।',
    },
    mistakes: [
      { en: 'Teaching only to the top students or lecturing nonstop for 45 minutes.', bn: 'শুধু সেরা শিক্ষার্থীদের লক্ষ্য করে পড়ানো বা টানা ৪৫ মিনিট বক্তৃতা দেওয়া।' },
    ],
    followUps: [
      { en: 'How do you handle a disruptive student without losing class time?', bn: 'ক্লাসের সময় নষ্ট না করে অমনোযোগী বা বিশৃঙ্খল শিক্ষার্থীকে কীভাবে সামলাবেন?' },
    ],
  },
  {
    id: 'teaching-why-teach',
    sectors: ['teaching'],
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Why did you choose teaching as a career?', bn: 'আপনি শিক্ষকতা পেশা কেন বেছে নিয়েছেন?' },
    why: {
      en: 'They want to see genuine interest in student growth rather than treating teaching as a temporary stopgap.',
      bn: 'তারা দেখতে চান আপনি সাময়িক বিকল্প হিসেবে নয়, বরং শিক্ষার্থীদের শেখানোর আগ্রহে এসেছেন।',
    },
    how: {
      en: 'Share a real experience of tutoring, mentoring, or explaining a tough topic to peers, and connect it to long-term growth as an educator.',
      bn: 'টিউশনি, মেন্টরিং বা সহপাঠীদের কঠিন বিষয় বোঝানোর একটি আসল অভিজ্ঞতা বলুন এবং দীর্ঘমেয়াদি আগ্রহের সাথে যুক্ত করুন।',
    },
    sample: {
      en: 'I discovered how much I enjoy breaking down difficult topics while tutoring [level] students during university. Seeing a student finally grasp a concept they feared is what drew me to teaching long-term.',
      bn: 'বিশ্ববিদ্যালয়ে পড়ার সময় [শ্রেণি]-র শিক্ষার্থীদের পড়ানোর অভিজ্ঞতা থেকে বুঝেছি কঠিন বিষয় সহজ করে বোঝাতে আমার ভালো লাগে। শিক্ষার্থীর ভয় কেটে যাওয়া দেখাই আমাকে স্থায়ীভাবে শিক্ষকতায় টেনেছে।',
    },
    mistakes: [
      { en: 'Saying "I am preparing for BCS, so I want a light job for now".', bn: '"আমি বিসিএস প্রস্তুতি নিচ্ছি, তাই আপাতত হালকা চাকরি চাই" বলা।' },
    ],
    followUps: [
      { en: 'How do you prepare before taking a new topic?', bn: 'নতুন কোনো টপিক পড়ানোর আগে কীভাবে প্রস্তুতি নেন?' },
    ],
  },
  {
    id: 'online-interview-readiness',
    sectors: ANY_SECTOR,
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'What if your internet drops or power goes out during an online interview?', bn: 'অনলাইন ইন্টারভিউ চলাকালীন ইন্টারনেট বা বিদ্যুৎ চলে গেলে কী করবেন?' },
    why: {
      en: 'Remote and hybrid interviews on Zoom/Meet are standard in Bangladesh; employers value candidates who prepare a backup plan.',
      bn: 'বাংলাদেশে এখন Zoom/Google Meet-এ প্রচুর ইন্টারভিউ হয়; আগে থেকে ব্যাকআপ পরিকল্পনা রাখা প্রার্থীদের প্রতিষ্ঠানগুলো গুরুত্ব দেয়।',
    },
    how: {
      en: 'Explain your preparation before the call (mobile hotspot ready, charged laptop/phone, quiet well-lit corner) and what you do if it still drops (rejoin via phone data or message HR politely within 2 minutes).',
      bn: 'কলের আগের প্রস্তুতি (মোবাইল ডেটা হটস্পট, চার্জড ডিভাইস, শান্ত ও আলোকিত জায়গা) এবং সংযোগ বিচ্ছিন্ন হলে ২ মিনিটের মধ্যে মোবাইল ডেটায় ফিরে আসা বা HR-কে জানানো।',
    },
    sample: {
      en: 'Before any online interview I keep my phone charged with mobile data ready as a hotspot, sit in a quiet well-lit spot, and test my mic 10 minutes early. If my Wi-Fi still drops, I switch to hotspot immediately or message the HR contact within two minutes.',
      bn: 'যেকোনো অনলাইন ইন্টারভিউয়ের আগে আমি ফোনে চার্জ ও মোবাইল ডেটা হটস্পট প্রস্তুত রাখি, শান্ত আলোকিত জায়গায় বসি এবং ১০ মিনিট আগে মাইক টেস্ট করি। তবুও Wi-Fi গেলে সাথে সাথে হটস্পটে যুক্ত হই বা ২ মিনিটের মধ্যে HR-কে জানাই।',
    },
    mistakes: [
      { en: 'Joining from a noisy room or lying in bed with poor lighting.', bn: 'শব্দপূর্ণ ঘর বা অপরিপাটি পরিবেশ ও কম আলোতে জয়েন করা।' },
    ],
    followUps: [
      { en: 'Do you prefer remote, hybrid, or on-site work?', bn: 'আপনি কি রিমোট, হাইব্রিড নাকি অফিসে কাজ করতে স্বাচ্ছন্দ্যবোধ করেন?' },
    ],
  },
  {
    id: 'corporate-handle-feedback',
    sectors: ['corporate', 'it', 'rmg', 'ngo'],
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'How do you react when your manager criticises your work?', bn: 'ম্যানেজার আপনার কাজের সমালোচনা করলে আপনি কীভাবে নেন?' },
    why: {
      en: 'Coachability is one of the top traits managers hire for, especially in freshers and mid-level staff.',
      bn: 'ভুল থেকে শেখার মানসিকতা (coachability) ম্যানেজাররা সবচেয়ে বেশি খোঁজেন।',
    },
    how: {
      en: 'Show you separate ego from work: listen calmly, ask clarifying questions, fix the output, and apply the lesson next time.',
      bn: 'ইগো আলাদা রেখে শান্তভাবে শোনা, স্পষ্ট প্রশ্ন করে বোঝা, কাজটি ঠিক করা এবং পরের বার সেই শিক্ষা কাজে লাগানো।',
    },
    sample: {
      en: 'I treat feedback as a shortcut to improve. I listen without getting defensive, ask one or two clarifying questions to be sure I understand what good looks like, fix the task promptly, and note it down so I do not repeat it.',
      bn: 'আমি ফিডব্যাককে দ্রুত উন্নতির সুযোগ হিসেবে দেখি। আত্মরক্ষামূলক না হয়ে শান্তভাবে শুনি, কী পরিবর্তন দরকার তা স্পষ্টভাবে বুঝে নিই, দ্রুত কাজটি ঠিক করি এবং লিখে রাখি যাতে পরের বার না হয়।',
    },
    mistakes: [
      { en: 'Saying "Nobody has ever criticised my work" or getting defensive.', bn: '"কেউ কখনো আমার কাজের সমালোচনা করেনি" বলা বা রেগে যাওয়া।' },
    ],
    followUps: [
      { en: 'Tell me about a time you disagreed with feedback.', bn: 'এমন একটি সময়ের কথা বলুন যখন আপনি ফিডব্যাকের সাথে একমত ছিলেন না।' },
    ],
  },
];
