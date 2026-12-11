// Interview questions, part 1: introductions and fresher questions that apply in every sector.
// Sample answers are TEMPLATES: [square brackets] are placeholders for the candidate's own facts. Nothing here is a statistic or a promise.

import { ANY_LEVEL, ANY_SECTOR, type InterviewQ } from './interviewTypes';

export const Q_GENERAL: InterviewQ[] = [
  {
    id: 'tell-me-about-yourself',
    sectors: ANY_SECTOR,
    type: 'intro',
    levels: ANY_LEVEL,
    q: { en: 'Tell me about yourself', bn: 'নিজের সম্পর্কে বলুন' },
    why: {
      en: 'They want a 1–2 minute summary of who you are professionally, and to see how clearly you communicate. It is almost always the first question.',
      bn: 'আপনি পেশাগতভাবে কে, তার ১–২ মিনিটের সারাংশ এবং আপনি কতটা গুছিয়ে কথা বলতে পারেন, সেটা তারা দেখতে চান। প্রায় সব ইন্টারভিউয়ের প্রথম প্রশ্ন এটাই।',
    },
    how: {
      en: 'Use present, past, future: who you are now (degree or job), one relevant thing you have done, and why this role is the next step. Do not read out your CV or start with your childhood.',
      bn: 'বর্তমান, অতীত, ভবিষ্যৎ: এখন আপনি কে (ডিগ্রি বা চাকরি), প্রাসঙ্গিক একটি কাজ বা অর্জন, আর কেন এই পদটি আপনার পরের ধাপ। সিভি মুখস্থ বলবেন না, ছোটবেলা থেকে শুরুও করবেন না।',
    },
    sample: {
      en: 'I am a recent BBA graduate in [major] from [university]. During my internship at [company] I [one real task and result]. I am applying for [role] because it lets me use these skills and keep learning in [field].',
      bn: 'আমি [বিশ্ববিদ্যালয়] থেকে [বিষয়]-এ সদ্য স্নাতক সম্পন্ন করেছি। [প্রতিষ্ঠান]-এ ইন্টার্নশিপের সময় আমি [একটি আসল কাজ ও ফলাফল] করেছি। আমি [পদ]-এ আবেদন করেছি কারণ এখানে এই দক্ষতা কাজে লাগানোর পাশাপাশি [ক্ষেত্র]-এ আরও শেখার সুযোগ আছে।',
    },
    mistakes: [
      { en: 'Reading the CV line by line.', bn: 'সিভি লাইন ধরে ধরে পড়ে যাওয়া।' },
      { en: 'Talking for more than two minutes or sharing family and personal details nobody asked for.', bn: 'দুই মিনিটের বেশি বলা, কিংবা না চাইলেও পারিবারিক ও ব্যক্তিগত তথ্য দেওয়া।' },
    ],
    followUps: [
      { en: 'Which of those experiences taught you the most?', bn: 'ওই অভিজ্ঞতাগুলোর মধ্যে কোনটি থেকে সবচেয়ে বেশি শিখেছেন?' },
      { en: 'Why did you choose this field?', bn: 'আপনি এই ক্ষেত্রটি কেন বেছে নিলেন?' },
    ],
  },
  {
    id: 'no-experience-why-hire',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ['fresher'],
    q: { en: 'You have no experience. Why should we hire you?', bn: 'আপনার তো অভিজ্ঞতা নেই। তাহলে আপনাকে কেন নেব?' },
    why: {
      en: 'They are checking whether you can turn a weak point into evidence of potential, without getting defensive.',
      bn: 'দুর্বল দিককে আত্মরক্ষার সুরে না বলে সম্ভাবনার প্রমাণ হিসেবে দাঁড় করাতে পারেন কি না, সেটাই দেখা হয়।',
    },
    how: {
      en: 'Agree calmly, then point to proof you can learn fast: an internship, thesis, club role, online course or freelance task. Link it to one need in the job advert.',
      bn: 'শান্তভাবে মেনে নিন, তারপর দ্রুত শেখার প্রমাণ দিন: ইন্টার্নশিপ, থিসিস, ক্লাবের দায়িত্ব, অনলাইন কোর্স বা ফ্রিল্যান্স কাজ। বিজ্ঞপ্তির একটি চাহিদার সাথে সেটি মিলিয়ে দিন।',
    },
    sample: {
      en: 'It is true I have not held a full-time job yet. But in [project or internship] I [specific thing you did], and I learned [tool] in [time] on my own. Your advert asks for [requirement], and that is exactly what I practised there.',
      bn: 'এটা ঠিক যে আমি এখনো পূর্ণকালীন চাকরি করিনি। তবে [প্রজেক্ট বা ইন্টার্নশিপ]-এ আমি [নির্দিষ্ট কাজ] করেছি এবং নিজে নিজে [টুল] শিখেছি। আপনাদের বিজ্ঞপ্তিতে [চাহিদা] চাওয়া হয়েছে, আর আমি ঠিক সেটাই অনুশীলন করেছি।',
    },
    mistakes: [
      { en: 'Apologising or saying "I will learn everything" with nothing to show.', bn: 'ক্ষমা চাওয়ার সুরে বলা, কিংবা কোনো প্রমাণ ছাড়া শুধু "সব শিখে নেব" বলা।' },
      { en: 'Claiming skills you cannot demonstrate if they test you.', bn: 'যে দক্ষতা পরীক্ষা করলে দেখাতে পারবেন না, তা দাবি করা।' },
    ],
    followUps: [
      { en: 'Show me one thing you built or finished on your own.', bn: 'নিজে করেছেন এমন একটি কাজ দেখান বা বলুন।' },
      { en: 'How fast can you become productive?', bn: 'কত দ্রুত কাজে দক্ষ হয়ে উঠতে পারবেন?' },
    ],
  },
  {
    id: 'final-year-project',
    sectors: ANY_SECTOR,
    type: 'technical',
    levels: ['fresher'],
    q: { en: 'Tell us about your thesis or final-year project', bn: 'আপনার থিসিস বা শেষ বর্ষের প্রজেক্ট সম্পর্কে বলুন' },
    why: {
      en: 'For freshers this is the only real work sample, so they test whether you understand your own work and can explain it simply.',
      bn: 'ফ্রেশারদের ক্ষেত্রে এটিই একমাত্র আসল কাজের নমুনা। তাই নিজের কাজ আপনি বোঝেন কি না এবং সহজে বোঝাতে পারেন কি না, সেটা যাচাই করা হয়।',
    },
    how: {
      en: 'Say the problem, what you did personally, the method or tool, and the result or what you learned, in about a minute. Be ready for one "why this method?" follow-up.',
      bn: 'এক মিনিটের মধ্যে বলুন: সমস্যা কী ছিল, আপনি নিজে কী করেছেন, কোন পদ্ধতি বা টুল ব্যবহার করেছেন, ফলাফল বা শেখা কী। "এই পদ্ধতি কেন?" ধরনের প্রশ্নের জন্য তৈরি থাকুন।',
    },
    sample: {
      en: 'My thesis was on [topic]. The problem was [problem]. I collected [data] from [source] and analysed it using [method or tool]. The main finding was [result]. My own part was [your role], and I learned [one lesson].',
      bn: 'আমার থিসিসের বিষয় ছিল [বিষয়]। সমস্যা ছিল [সমস্যা]। আমি [উৎস] থেকে [তথ্য] সংগ্রহ করে [পদ্ধতি বা টুল] দিয়ে বিশ্লেষণ করেছি। প্রধান ফলাফল ছিল [ফলাফল]। আমার নিজের দায়িত্ব ছিল [আপনার ভূমিকা], আর আমি শিখেছি [একটি শিক্ষা]।',
    },
    mistakes: [
      { en: 'Saying "we" for everything so your own role is unclear.', bn: 'সবকিছুতে "আমরা" বলা, ফলে আপনার নিজের ভূমিকা অস্পষ্ট থাকা।' },
      { en: 'Memorised textbook language you cannot explain when asked why.', bn: 'মুখস্থ বইয়ের ভাষা বলা, যা "কেন" জিজ্ঞেস করলে ব্যাখ্যা করতে পারেন না।' },
    ],
    followUps: [
      { en: 'What would you do differently now?', bn: 'এখন হলে আপনি কী আলাদা করতেন?' },
      { en: 'What was the hardest part?', bn: 'সবচেয়ে কঠিন অংশ কোনটি ছিল?' },
    ],
  },
  {
    id: 'ms-office-skills',
    sectors: ['bank', 'corporate', 'ngo', 'govt', 'rmg', 'teaching'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'How good are you in MS Office, especially Excel?', bn: 'এমএস অফিস, বিশেষ করে এক্সেলে আপনি কতটা দক্ষ?' },
    why: {
      en: 'Many Bangladeshi employers use this as a quick practical filter and may hand you a short Excel task on the spot.',
      bn: 'অনেক প্রতিষ্ঠান এটিকে দ্রুত বাস্তব যাচাইয়ের উপায় হিসেবে ব্যবহার করে, এমনকি সঙ্গে সঙ্গে ছোট একটি এক্সেল কাজও দিতে পারে।',
    },
    how: {
      en: 'Name the exact features you use (for example VLOOKUP, pivot tables, formulas, charts, mail merge), say what you used them for, and rate yourself honestly.',
      bn: 'যে ফিচারগুলো সত্যিই ব্যবহার করেন তাদের নাম বলুন (যেমন VLOOKUP, পিভট টেবিল, ফর্মুলা, চার্ট, মেইল মার্জ), কীসের জন্য ব্যবহার করেছেন তা বলুন এবং নিজের স্তর সৎভাবে বলুন।',
    },
    sample: {
      en: 'I use Excel daily. I am comfortable with [formulas, pivot tables, VLOOKUP, charts], and in [project or internship] I used them to [specific result]. I am not yet advanced in [macros], but I am learning it.',
      bn: 'আমি নিয়মিত এক্সেল ব্যবহার করি। [ফর্মুলা, পিভট টেবিল, VLOOKUP, চার্ট] আমি স্বচ্ছন্দ, এবং [প্রজেক্ট বা ইন্টার্নশিপ]-এ এগুলো দিয়ে [নির্দিষ্ট ফলাফল] করেছি। [ম্যাক্রো]-তে এখনো দক্ষ নই, তবে শিখছি।',
    },
    mistakes: [
      { en: 'Saying "expert" and then failing a basic formula test.', bn: '"এক্সপার্ট" বলে তারপর সাধারণ ফর্মুলা টেস্টে আটকে যাওয়া।' },
      { en: 'Listing only "MS Word, Excel, PowerPoint" with no example of use.', bn: 'ব্যবহারের কোনো উদাহরণ ছাড়া শুধু "ওয়ার্ড, এক্সেল, পাওয়ারপয়েন্ট" বলা।' },
    ],
    followUps: [
      { en: 'What is the difference between VLOOKUP and XLOOKUP?', bn: 'VLOOKUP আর XLOOKUP-এর পার্থক্য কী?' },
      { en: 'How would you clean a messy list of 1,000 names?', bn: '১,০০০ নামের এলোমেলো তালিকা কীভাবে পরিষ্কার করবেন?' },
    ],
  },
  {
    id: 'strengths',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'What are your strengths?', bn: 'আপনার সবল দিকগুলো কী কী?' },
    why: {
      en: 'They check self-awareness and whether your strengths match what the job needs.',
      bn: 'আপনার আত্মসচেতনতা আছে কি না এবং আপনার সবল দিক পদের চাহিদার সাথে মেলে কি না, সেটা দেখা হয়।',
    },
    how: {
      en: 'Pick two strengths from the job advert, and back each with a short real example. A strength without an example sounds like a slogan.',
      bn: 'বিজ্ঞপ্তি থেকে মিল রেখে দুটি সবল দিক বেছে নিন এবং প্রতিটির সাথে ছোট একটি আসল উদাহরণ দিন। উদাহরণ ছাড়া সবল দিক স্লোগানের মতো শোনায়।',
    },
    sample: {
      en: 'Two strengths: I am organised and I communicate clearly. For example, when I managed [event or task], I kept a checklist and daily updates, and we finished [result] on time.',
      bn: 'আমার দুটি সবল দিক: আমি গোছানো এবং পরিষ্কারভাবে যোগাযোগ করতে পারি। যেমন [ইভেন্ট বা কাজ] সামলানোর সময় আমি চেকলিস্ট ও দৈনিক আপডেট রেখেছিলাম, ফলে আমরা [ফলাফল] সময়মতো শেষ করেছি।',
    },
    mistakes: [
      { en: 'A long list of adjectives ("hardworking, honest, smart…") with no proof.', bn: 'প্রমাণ ছাড়া বিশেষণের লম্বা তালিকা ("পরিশ্রমী, সৎ, বুদ্ধিমান…")।' },
      { en: 'Choosing strengths that have nothing to do with the job.', bn: 'পদের সাথে সম্পর্কহীন সবল দিক বেছে নেওয়া।' },
    ],
    followUps: [
      { en: 'Give me another example of that strength.', bn: 'ওই সবল দিকের আরেকটি উদাহরণ দিন।' },
      { en: 'How would your friends or teachers describe you?', bn: 'বন্ধু বা শিক্ষকরা আপনাকে কীভাবে বর্ণনা করবেন?' },
    ],
  },
  {
    id: 'weaknesses',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'What are your weaknesses?', bn: 'আপনার দুর্বল দিকগুলো কী কী?' },
    why: {
      en: 'They want honesty and proof that you work on improving, not a fake weakness like "I work too hard".',
      bn: 'তারা সততা এবং উন্নতির চেষ্টা দেখতে চান। "আমি বেশি পরিশ্রম করি"-র মতো বানানো দুর্বলতা তারা পছন্দ করেন না।',
    },
    how: {
      en: 'Choose a real but non-critical weakness (not a core skill of the job), say what you are doing about it, and show some progress.',
      bn: 'এমন একটি সত্যিকারের দুর্বলতা বলুন যা পদের মূল দক্ষতা নয়, তা সামলাতে কী করছেন বলুন এবং কিছুটা অগ্রগতি দেখান।',
    },
    sample: {
      en: 'I used to hesitate to speak up in big meetings. I now prepare two points beforehand and share one early, and in [recent situation] this helped me present [result].',
      bn: 'বড় মিটিংয়ে কথা বলতে আমি আগে দ্বিধা করতাম। এখন আগে থেকে দুটি পয়েন্ট প্রস্তুত রাখি এবং শুরুতেই একটি বলি। [সাম্প্রতিক ঘটনা]-য় এতে আমি [ফলাফল] উপস্থাপন করতে পেরেছি।',
    },
    mistakes: [
      { en: 'Disguised strengths ("I am a perfectionist").', bn: 'সবল দিককে দুর্বলতা সাজিয়ে বলা ("আমি পারফেকশনিস্ট")।' },
      { en: 'Naming a weakness that rules you out, such as "I cannot meet deadlines".', bn: 'যে দুর্বলতায় আপনি বাদ পড়ে যাবেন, সেটা বলা, যেমন "আমি ডেডলাইন মানতে পারি না"।' },
    ],
    followUps: [
      { en: 'How do you know you are improving?', bn: 'উন্নতি হচ্ছে বুঝলেন কীভাবে?' },
      { en: 'Has it ever cost you at work or university?', bn: 'এর কারণে কখনো কাজে বা পড়াশোনায় সমস্যা হয়েছে?' },
    ],
  },
  {
    id: 'why-should-we-hire-you',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Why should we hire you?', bn: 'আমরা আপনাকে কেন নেব?' },
    why: {
      en: 'They want your pitch: how your skills solve their problem. It is a closing-style question.',
      bn: 'এটি আপনার পিচ: আপনার দক্ষতা কীভাবে তাদের সমস্যা মেটাবে। এটি অনেকটা সমাপনী ধরনের প্রশ্ন।',
    },
    how: {
      en: 'Match two or three needs from the advert to your proof. Be confident and specific; do not compare yourself with other candidates.',
      bn: 'বিজ্ঞপ্তির দুই-তিনটি চাহিদা আপনার প্রমাণের সাথে মিলিয়ে বলুন। আত্মবিশ্বাসী ও নির্দিষ্ট থাকুন, অন্য প্রার্থীদের সাথে তুলনা করবেন না।',
    },
    sample: {
      en: 'Your advert stresses [need 1] and [need 2]. In [experience] I [proof for need 1], and I [proof for need 2]. I can bring that to your team and I am keen to grow with it.',
      bn: 'আপনাদের বিজ্ঞপ্তিতে [চাহিদা ১] ও [চাহিদা ২]-এর ওপর জোর দেওয়া হয়েছে। [অভিজ্ঞতা]-য় আমি [চাহিদা ১-এর প্রমাণ] এবং [চাহিদা ২-এর প্রমাণ] করেছি। এটি আমি আপনাদের টিমে আনতে পারব এবং এর সাথে বেড়ে উঠতে আগ্রহী।',
    },
    mistakes: [
      { en: 'Answering "because I need a job".', bn: '"কারণ আমার চাকরি দরকার" বলা।' },
      { en: 'Saying you are better than other candidates, whom you have not met.', bn: 'যাদের দেখেননি, সেই অন্য প্রার্থীদের চেয়ে নিজেকে ভালো বলা।' },
    ],
    followUps: [
      { en: 'What would you do in your first 30 days?', bn: 'প্রথম ৩০ দিনে আপনি কী করবেন?' },
      { en: 'What can you NOT do yet?', bn: 'আপনি এখনো কোন কাজটি পারেন না?' },
    ],
  },
  {
    id: 'gap-in-cv',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ['fresher', 'mid'],
    q: { en: 'Why is there a gap in your CV?', bn: 'আপনার সিভিতে ফাঁক কেন?' },
    why: {
      en: 'They want a calm, honest explanation and a sign that you stayed active or learning.',
      bn: 'তারা শান্ত ও সৎ ব্যাখ্যা এবং এই সময়ে আপনি সক্রিয় বা শিক্ষারত ছিলেন কি না, তার ইঙ্গিত চান।',
    },
    how: {
      en: 'State the reason briefly and truthfully (study, health, family, job search), mention anything useful you did, then move to why you are ready now.',
      bn: 'কারণটি সংক্ষেপে ও সত্যি বলুন (পড়াশোনা, স্বাস্থ্য, পরিবার, চাকরি খোঁজা), এ সময়ে কিছু কাজে লাগার মতো করে থাকলে বলুন, তারপর এখন কেন প্রস্তুত তা বলুন।',
    },
    sample: {
      en: 'I took [duration] to [honest reason]. During that time I [course, freelance work, self-study]. I am now fully ready to commit to a full-time role.',
      bn: 'আমি [সময়] [সত্য কারণে] বিরতি নিয়েছিলাম। এ সময় আমি [কোর্স, ফ্রিল্যান্স কাজ, নিজে শেখা] করেছি। এখন আমি পূর্ণকালীন দায়িত্ব নিতে পুরোপুরি প্রস্তুত।',
    },
    mistakes: [
      { en: 'Hiding the gap or giving a story that does not match your CV dates.', bn: 'ফাঁক লুকানো, কিংবা সিভির তারিখের সাথে মেলে না এমন গল্প বলা।' },
      { en: 'Blaming a former employer or sounding bitter.', bn: 'আগের নিয়োগকর্তাকে দোষ দেওয়া বা তিক্ততা প্রকাশ করা।' },
    ],
    followUps: [
      { en: 'Are you sure you will not take another break soon?', bn: 'শিগগির আবার বিরতি নেবেন না তো?' },
      { en: 'What did you learn during that time?', bn: 'ওই সময়ে কী শিখেছেন?' },
    ],
  },
  {
    id: 'five-year-plan',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Where do you see yourself in five years?', bn: 'পাঁচ বছর পর নিজেকে কোথায় দেখেন?' },
    why: {
      en: 'They check whether your goals fit the career path they can offer, and whether you are likely to stay.',
      bn: 'আপনার লক্ষ্য তাদের দেওয়া ক্যারিয়ার পথের সাথে মেলে কি না এবং আপনি টিকে থাকবেন কি না, সেটা তারা বুঝতে চান।',
    },
    how: {
      en: 'Describe skills and responsibility you want to grow, in the same field. Avoid naming another company, a different field, or exact titles you cannot promise.',
      bn: 'একই ক্ষেত্রে কোন দক্ষতা ও দায়িত্বে বেড়ে উঠতে চান তা বলুন। অন্য প্রতিষ্ঠান, ভিন্ন ক্ষেত্র বা নিশ্চিত করা যায় না এমন নির্দিষ্ট পদবির নাম এড়িয়ে চলুন।',
    },
    sample: {
      en: 'In five years I want to be a reliable specialist in [area], taking on larger responsibilities such as [example]. I want to keep learning [skills] and contribute to the team along the way.',
      bn: 'পাঁচ বছরে আমি [ক্ষেত্র]-এ নির্ভরযোগ্য একজন বিশেষজ্ঞ হতে চাই এবং [উদাহরণ]-এর মতো বড় দায়িত্ব নিতে চাই। এর মধ্যে [দক্ষতা] শিখতে থাকব এবং টিমে অবদান রাখব।',
    },
    mistakes: [
      { en: 'Saying you want the interviewer\'s job, or that you plan to go abroad.', bn: 'ইন্টারভিউয়ারের চেয়ার চাওয়া, বা বিদেশে চলে যাওয়ার পরিকল্পনার কথা বলা।' },
      { en: 'Having no answer at all.', bn: 'কোনো উত্তরই না থাকা।' },
    ],
    followUps: [
      { en: 'What will you do if the role does not grow as you expect?', bn: 'পদটি আপনার আশামতো এগোতে না পারলে কী করবেন?' },
      { en: 'What skills are you building for that?', bn: 'সেজন্য কোন দক্ষতা গড়ছেন?' },
    ],
  },
  {
    id: 'questions-for-us',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Do you have any questions for us?', bn: 'আপনার কি আমাদের কাছে কোনো প্রশ্ন আছে?' },
    why: {
      en: 'It shows interest and preparation. Saying "no questions" can look uninterested.',
      bn: 'এতে আপনার আগ্রহ ও প্রস্তুতি বোঝা যায়। "কোনো প্রশ্ন নেই" বললে অনাগ্রহী মনে হতে পারে।',
    },
    how: {
      en: 'Ask one or two about the role, the team or how success is measured. Do not open with salary, leave or holidays, and do not ask what could be found on their website.',
      bn: 'পদ, টিম বা সাফল্য কীভাবে মাপা হয় সে বিষয়ে এক-দুটি প্রশ্ন করুন। শুরুতেই বেতন, ছুটি নিয়ে প্রশ্ন নয়, আর ওয়েবসাইটেই পাওয়া যায় এমন বিষয়ও জিজ্ঞেস করবেন না।',
    },
    sample: {
      en: 'What does a successful first six months look like in this role? And how is the team structured?',
      bn: 'এই পদে প্রথম ছয় মাসে সফলতা বলতে আপনারা কী বোঝেন? আর টিমটি কীভাবে সাজানো?',
    },
    mistakes: [
      { en: 'Asking only about salary and holidays.', bn: 'শুধু বেতন আর ছুটির কথা জিজ্ঞেস করা।' },
      { en: 'Asking nothing.', bn: 'কিছুই জিজ্ঞেস না করা।' },
    ],
    followUps: [
      { en: 'Is there anything that worries you about your fit for this role?', bn: 'এই পদে আপনার উপযুক্ততা নিয়ে কি কোনো দুশ্চিন্তা আছে?' },
    ],
  },
];
