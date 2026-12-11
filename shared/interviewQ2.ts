// Interview questions, part 2: motivation, behavioural, situational and salary/joining questions for the workplace.
// Sample answers are TEMPLATES ([brackets] = the candidate's own facts). No statistics, no promises.

import { ANY_LEVEL, ANY_SECTOR, type InterviewQ } from './interviewTypes';

export const Q_WORKPLACE: InterviewQ[] = [
  {
    id: 'why-this-company',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Why do you want to work for our organisation?', bn: 'আপনি আমাদের প্রতিষ্ঠানে কেন কাজ করতে চান?' },
    why: {
      en: 'They check that you did your homework and are not mass-applying to every advert.',
      bn: 'আপনি আগে থেকে খোঁজখবর নিয়েছেন কি না এবং সব বিজ্ঞপ্তিতে এলোমেলো আবেদন করছেন না, সেটা বোঝার জন্য।',
    },
    how: {
      en: 'Spend ten minutes on their website and news. Mention one true, specific thing (a product, programme, value or recent project) and link it to your own goals.',
      bn: 'আগে দশ মিনিট তাদের ওয়েবসাইট ও খবর দেখুন। একটি সত্য ও নির্দিষ্ট বিষয় (পণ্য, কর্মসূচি, মূল্যবোধ বা সাম্প্রতিক প্রজেক্ট) উল্লেখ করে নিজের লক্ষ্যের সাথে মিলিয়ে বলুন।',
    },
    sample: {
      en: 'I have followed [company] for [time] and I admire [specific thing]. In this role I could use my [skill] and learn from [what you would learn here], which fits where I want to grow.',
      bn: 'আমি [সময়] ধরে [প্রতিষ্ঠান]-কে অনুসরণ করছি এবং [নির্দিষ্ট বিষয়] আমাকে মুগ্ধ করে। এই পদে আমি আমার [দক্ষতা] কাজে লাগাতে পারব এবং [এখানে যা শিখবেন] থেকে শিখতে পারব, যা আমার বেড়ে ওঠার লক্ষ্যের সাথে মেলে।',
    },
    mistakes: [
      { en: 'Praising the company with generic lines such as "it is a reputed organisation".', bn: '"এটি একটি নামকরা প্রতিষ্ঠান"-এর মতো সাধারণ প্রশংসা করা।' },
      { en: 'Getting a fact about them wrong.', bn: 'তাদের সম্পর্কে ভুল তথ্য বলা।' },
    ],
    followUps: [
      { en: 'What do you know about our competitors?', bn: 'আমাদের প্রতিযোগীদের সম্পর্কে কী জানেন?' },
      { en: 'What would you improve about us?', bn: 'আমাদের কোন বিষয়টি আপনি আরও ভালো করতে চাইবেন?' },
    ],
  },
  {
    id: 'greatest-achievement',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'What is your greatest achievement?', bn: 'আপনার সবচেয়ে বড় অর্জন কী?' },
    why: {
      en: 'They want to see what you value and what results you can create, ideally with a number or a clear outcome.',
      bn: 'আপনি কী মূল্য দেন এবং কী ধরনের ফল আনতে পারেন, সেটা দেখতে চান। সম্ভব হলে সংখ্যা বা স্পষ্ট ফলাফলসহ।',
    },
    how: {
      en: 'Pick one achievement that is recent and relevant. Use the STAR steps (situation, task, action, result) and be clear about your own contribution.',
      bn: 'সাম্প্রতিক ও প্রাসঙ্গিক একটি অর্জন বেছে নিন। STAR ধাপে (পরিস্থিতি, দায়িত্ব, কাজ, ফলাফল) বলুন এবং আপনার নিজের অবদান স্পষ্ট করুন।',
    },
    sample: {
      en: 'At [place] we faced [problem]. My task was [your responsibility]. I [specific actions], and as a result [real outcome, with a number only if it is true].',
      bn: '[স্থান]-এ আমরা [সমস্যা]-র মুখে পড়েছিলাম। আমার দায়িত্ব ছিল [আপনার দায়িত্ব]। আমি [নির্দিষ্ট কাজ] করেছি, ফলে [আসল ফলাফল, সংখ্যা শুধু সত্যি হলে]।',
    },
    mistakes: [
      { en: 'Picking something from school years when you have recent examples.', bn: 'সাম্প্রতিক উদাহরণ থাকতেও স্কুলজীবনের কিছু বলা।' },
      { en: 'Making up figures that fall apart under follow-up questions.', bn: 'বানানো সংখ্যা বলা, যা পরের প্রশ্নে ধরা পড়ে যায়।' },
    ],
    followUps: [
      { en: 'What was your exact role?', bn: 'আপনার নির্দিষ্ট ভূমিকা কী ছিল?' },
      { en: 'What would have happened without you?', bn: 'আপনি না থাকলে কী হতো?' },
    ],
  },
  {
    id: 'work-under-pressure',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'How do you handle pressure and tight deadlines?', bn: 'চাপ ও কঠিন ডেডলাইন কীভাবে সামলান?' },
    why: {
      en: 'They want a method, not a claim. Most jobs have busy periods.',
      bn: 'দাবি নয়, তারা একটি পদ্ধতি দেখতে চান। প্রায় সব কাজেই ব্যস্ত সময় আসে।',
    },
    how: {
      en: 'Describe your system (prioritise, break into steps, communicate early) and give one real example where it worked.',
      bn: 'আপনার পদ্ধতিটি বলুন (অগ্রাধিকার ঠিক করা, কাজ ভাগ করা, আগেভাগে জানানো) এবং এটি কাজ করেছে এমন একটি আসল উদাহরণ দিন।',
    },
    sample: {
      en: 'I list tasks by urgency, break the biggest into steps and tell my manager early if something is at risk. For example, during [busy period] I [specific action] and delivered [result] on time.',
      bn: 'আমি কাজগুলোকে জরুরি অনুযায়ী সাজাই, বড় কাজ ধাপে ভাগ করি এবং কিছু ঝুঁকিতে থাকলে আগেই ম্যানেজারকে জানাই। যেমন [ব্যস্ত সময়]-এ আমি [নির্দিষ্ট কাজ] করে [ফলাফল] সময়মতো দিয়েছি।',
    },
    mistakes: [
      { en: 'Saying "I never feel pressure".', bn: '"আমি কখনো চাপ অনুভব করি না" বলা।' },
      { en: 'Describing panic or last-minute all-nighters as a good habit.', bn: 'আতঙ্ক বা শেষ মুহূর্তের রাত জাগাকে ভালো অভ্যাস হিসেবে বলা।' },
    ],
    followUps: [
      { en: 'What do you do when two deadlines clash?', bn: 'দুটি ডেডলাইন একসাথে পড়লে কী করেন?' },
    ],
  },
  {
    id: 'team-conflict',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'Tell me about a conflict with a teammate and how you resolved it', bn: 'সহকর্মীর সাথে মতবিরোধ হয়েছিল এমন একটি ঘটনা ও কীভাবে মিটিয়েছিলেন, বলুন' },
    why: {
      en: 'They check maturity, respect for others and whether you take initiative to fix problems.',
      bn: 'আপনার পরিপক্বতা, অন্যের প্রতি সম্মান এবং সমস্যা মেটাতে উদ্যোগ নেন কি না, সেটা দেখা হয়।',
    },
    how: {
      en: 'Choose a mild, work-related disagreement. Show that you listened, found common ground and kept the relationship. Never blame the other person.',
      bn: 'কাজসংক্রান্ত একটি মৃদু মতবিরোধ বেছে নিন। দেখান আপনি শুনেছেন, মিল খুঁজেছেন এবং সম্পর্ক ঠিক রেখেছেন। অন্যজনকে দোষ দেবেন না।',
    },
    sample: {
      en: 'In [project] a teammate and I disagreed on [issue]. I asked to hear their reasons first, then shared mine, and we agreed to [compromise]. The project finished well and we still work together.',
      bn: '[প্রজেক্ট]-এ [বিষয়] নিয়ে আমার ও এক সহকর্মীর মতভেদ হয়েছিল। আমি আগে তাঁর যুক্তি শুনতে চেয়েছি, তারপর নিজেরটা বলেছি, এবং আমরা [সমঝোতা] করেছি। প্রজেক্ট ভালোভাবে শেষ হয়েছে, আর আমরা এখনো একসাথে কাজ করি।',
    },
    mistakes: [
      { en: 'Saying "I never have conflicts".', bn: '"আমার কখনো মতবিরোধ হয় না" বলা।' },
      { en: 'Telling a story where you were right and the other person was simply wrong.', bn: 'এমন গল্প বলা যেখানে আপনি সবসময় ঠিক, অন্যজন শুধু ভুল।' },
    ],
    followUps: [
      { en: 'What would you do if your manager disagreed with you?', bn: 'ম্যানেজার আপনার সাথে একমত না হলে কী করতেন?' },
    ],
  },
  {
    id: 'mistake-or-failure',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'Tell me about a mistake or failure and what you learned', bn: 'একটি ভুল বা ব্যর্থতার কথা বলুন এবং তা থেকে কী শিখেছেন' },
    why: {
      en: 'They test honesty and whether you learn rather than hide or blame.',
      bn: 'আপনি সৎ কি না এবং ভুল লুকানো বা দোষ চাপানোর বদলে শেখেন কি না, সেটা পরীক্ষা করা হয়।',
    },
    how: {
      en: 'Pick a real, small-to-medium mistake. Own it in one sentence, explain the fix and end with what you do differently now.',
      bn: 'একটি সত্যিকারের ছোট থেকে মাঝারি ভুল বেছে নিন। এক বাক্যে স্বীকার করুন, কীভাবে ঠিক করেছেন বলুন এবং এখন কী আলাদা করেন তা দিয়ে শেষ করুন।',
    },
    sample: {
      en: 'Once I [mistake] because I did not [missed step]. I told my supervisor straight away, fixed it by [action], and since then I always [new habit].',
      bn: 'একবার আমি [ভুল] করেছিলাম কারণ [বাদ পড়া ধাপ] করিনি। আমি সঙ্গে সঙ্গে সুপারভাইজারকে জানাই, [কাজ] করে সেটি ঠিক করি, এবং তখন থেকে সবসময় [নতুন অভ্যাস] মেনে চলি।',
    },
    mistakes: [
      { en: 'Saying you have never failed.', bn: 'কখনো ব্যর্থ হননি বলা।' },
      { en: 'Choosing a mistake so serious it worries them, or one that was really someone else\'s fault.', bn: 'এত গুরুতর ভুল বেছে নেওয়া যা তাদের দুশ্চিন্তায় ফেলে, বা আসলে অন্যের দোষ এমন ঘটনা বলা।' },
    ],
    followUps: [
      { en: 'How did your manager react?', bn: 'আপনার ম্যানেজার কীভাবে প্রতিক্রিয়া দেখিয়েছিলেন?' },
    ],
  },
  {
    id: 'why-leaving-job',
    sectors: ANY_SECTOR,
    type: 'motivation',
    levels: ['mid', 'senior'],
    q: { en: 'Why are you leaving your current job?', bn: 'আপনি বর্তমান চাকরি কেন ছাড়ছেন?' },
    why: {
      en: 'They look for red flags: conflict, poor attitude or instability. They also want to know what you are moving towards.',
      bn: 'তারা সতর্কসংকেত খোঁজেন: বিবাদ, নেতিবাচক মনোভাব বা অস্থিরতা। আপনি কীসের দিকে এগোচ্ছেন, সেটাও জানতে চান।',
    },
    how: {
      en: 'Stay positive and forward-looking: growth, new responsibility or a better fit. Never criticise your boss or company.',
      bn: 'ইতিবাচক ও সামনের দিকে তাকানো উত্তর দিন: বেড়ে ওঠা, নতুন দায়িত্ব বা ভালো মিল। বস বা প্রতিষ্ঠানের সমালোচনা করবেন না।',
    },
    sample: {
      en: 'I have learned a lot at [current company] about [skill]. I am now looking for a role with more responsibility in [area], and this position offers exactly that.',
      bn: '[বর্তমান প্রতিষ্ঠান]-এ আমি [দক্ষতা] নিয়ে অনেক শিখেছি। এখন আমি [ক্ষেত্র]-এ আরও বেশি দায়িত্বের পদ খুঁজছি, আর এই পদটি ঠিক সেটাই দেয়।',
    },
    mistakes: [
      { en: 'Complaining about salary, boss or colleagues.', bn: 'বেতন, বস বা সহকর্মীদের নিয়ে অভিযোগ করা।' },
      { en: 'Giving a reason that contradicts what your current employer will say in a reference check.', bn: 'এমন কারণ বলা যা বর্তমান নিয়োগকর্তার রেফারেন্সের সাথে মেলে না।' },
    ],
    followUps: [
      { en: 'Did you discuss this with your current manager?', bn: 'বর্তমান ম্যানেজারের সাথে কি এ বিষয়ে কথা বলেছেন?' },
    ],
  },
  {
    id: 'salary-expectation',
    sectors: ANY_SECTOR,
    type: 'offer',
    levels: ANY_LEVEL,
    q: { en: 'What is your salary expectation?', bn: 'আপনার বেতনের প্রত্যাশা কত?' },
    why: {
      en: 'They check whether your expectation fits their budget, and whether you know your market value.',
      bn: 'আপনার প্রত্যাশা তাদের বাজেটের সাথে মেলে কি না এবং আপনি নিজের বাজারমূল্য জানেন কি না, সেটা দেখা হয়।',
    },
    how: {
      en: 'Research the range for the role and your level first (see our salary guides). Give a reasonable range, say it is open to discussion, and if the circular fixes a pay scale, follow it.',
      bn: 'আগে পদ ও আপনার স্তরের বেতনের রেঞ্জ জেনে নিন (আমাদের বেতন গাইড দেখুন)। যুক্তিসঙ্গত একটি রেঞ্জ বলুন, আলোচনার সুযোগ রাখুন, আর বিজ্ঞপ্তিতে বেতন কাঠামো নির্ধারিত থাকলে তা মেনে চলুন।',
    },
    sample: {
      en: 'Based on the responsibilities and what I understand the market range to be for this level, I am expecting between BDT [X] and [Y], and I am open to discussing the full package.',
      bn: 'দায়িত্ব এবং এই স্তরের বাজারদর সম্পর্কে আমার ধারণা অনুযায়ী আমি [X] থেকে [Y] টাকার মধ্যে প্রত্যাশা করি, এবং পুরো প্যাকেজ নিয়ে আলোচনায় আমি উন্মুক্ত।',
    },
    mistakes: [
      { en: 'Naming a number with no research, far above or below the market.', bn: 'কোনো খোঁজ ছাড়া বাজার থেকে অনেক বেশি বা কম অঙ্ক বলা।' },
      { en: 'Saying "anything is fine", which weakens your negotiating position.', bn: '"যা দেবেন তাই চলবে" বলা, যা দরকষাকষিতে আপনাকে দুর্বল করে।' },
    ],
    followUps: [
      { en: 'What is your current salary?', bn: 'আপনার বর্তমান বেতন কত?' },
      { en: 'Would you accept less if the role is right?', bn: 'পদটি ভালো হলে কম বেতনেও কি রাজি হবেন?' },
    ],
  },
  {
    id: 'when-can-you-join',
    sectors: ANY_SECTOR,
    type: 'offer',
    levels: ['mid', 'senior'],
    q: { en: 'When can you join?', bn: 'আপনি কবে যোগ দিতে পারবেন?' },
    why: {
      en: 'They plan hiring around your date and check that you will respect your notice period.',
      bn: 'আপনার তারিখ অনুযায়ী তাদের নিয়োগ পরিকল্পনা হয়, এবং আপনি নোটিশ পিরিয়ড মেনে চলবেন কি না তাও দেখেন।',
    },
    how: {
      en: 'Give a real date based on your contract notice period. Do not promise to leave without notice; it shows how you would leave them too.',
      bn: 'চুক্তির নোটিশ পিরিয়ড অনুযায়ী বাস্তব তারিখ বলুন। নোটিশ ছাড়া ছেড়ে আসার কথা বলবেন না, কারণ তাদের ছাড়ার সময়ও আপনি তেমনই করবেন বলে ধরে নিতে পারেন।',
    },
    sample: {
      en: 'My notice period is [number] days, so I can join on [date] if the offer is confirmed. I will hand over my work properly before leaving.',
      bn: 'আমার নোটিশ পিরিয়ড [সংখ্যা] দিন, তাই অফার নিশ্চিত হলে আমি [তারিখ]-এ যোগ দিতে পারব। যাওয়ার আগে আমি কাজ ঠিকমতো বুঝিয়ে দিয়ে যাব।',
    },
    mistakes: [
      { en: 'Saying "tomorrow" while still under contract.', bn: 'চুক্তিতে থাকা অবস্থায় "কালই" বলা।' },
    ],
    followUps: [
      { en: 'Can your current employer shorten the notice period?', bn: 'আপনার বর্তমান প্রতিষ্ঠান কি নোটিশ কমাতে রাজি হবে?' },
    ],
  },
  {
    id: 'relocation-posting',
    sectors: ['bank', 'ngo', 'govt', 'corporate', 'rmg'],
    type: 'offer',
    levels: ANY_LEVEL,
    q: { en: 'Are you willing to work outside Dhaka or accept a transfer?', bn: 'আপনি কি ঢাকার বাইরে কাজ করতে বা বদলি মেনে নিতে রাজি?' },
    why: {
      en: 'Banks, NGOs, factories and government posts often place new staff in branches, field offices or districts.',
      bn: 'ব্যাংক, এনজিও, কারখানা ও সরকারি পদে নতুনদের প্রায়ই শাখা, মাঠ অফিস বা জেলায় পদায়ন করা হয়।',
    },
    how: {
      en: 'Answer honestly. If you are willing, say so plainly and add a short supporting fact. If you have a real limit, say so politely rather than promising and refusing later.',
      bn: 'সৎভাবে উত্তর দিন। রাজি থাকলে স্পষ্ট বলুন এবং সংক্ষিপ্ত একটি সমর্থক তথ্য যোগ করুন। সত্যিকারের কোনো সীমাবদ্ধতা থাকলে প্রতিশ্রুতি দিয়ে পরে না করার বদলে বিনয়ের সাথে এখনই বলুন।',
    },
    sample: {
      en: 'Yes, I am comfortable working in any location the organisation needs. I have lived and studied away from home for [years], so I can settle in quickly.',
      bn: 'জি, প্রতিষ্ঠানের প্রয়োজন অনুযায়ী যেকোনো স্থানে কাজ করতে আমি স্বচ্ছন্দ। আমি [বছর] বাড়ির বাইরে থেকে পড়াশোনা করেছি, তাই দ্রুত মানিয়ে নিতে পারি।',
    },
    mistakes: [
      { en: 'Saying yes without meaning it, then refusing after the offer.', bn: 'মন থেকে না চেয়েও রাজি বলা, তারপর অফারের পর অস্বীকার করা।' },
    ],
    followUps: [
      { en: 'How would you manage living away from your family?', bn: 'পরিবার থেকে দূরে কীভাবে থাকবেন?' },
    ],
  },
  {
    id: 'leadership-experience',
    sectors: ANY_SECTOR,
    type: 'behavioral',
    levels: ['mid', 'senior'],
    q: { en: 'Describe a time you led a team or project', bn: 'আপনি কোনো টিম বা প্রজেক্ট নেতৃত্ব দিয়েছেন, এমন একটি সময়ের কথা বলুন' },
    why: {
      en: 'They want to know how you organise people, make decisions and handle problems, not only your title.',
      bn: 'পদবি নয়, আপনি কীভাবে মানুষকে সংগঠিত করেন, সিদ্ধান্ত নেন ও সমস্যা সামলান, সেটাই তারা জানতে চান।',
    },
    how: {
      en: 'Name the goal, team size, how you divided work and handled one difficulty, and the outcome. Credit the team as well as yourself.',
      bn: 'লক্ষ্য, টিমের আকার, কাজ কীভাবে ভাগ করেছেন, একটি সমস্যা কীভাবে সামলেছেন এবং ফলাফল বলুন। নিজের পাশাপাশি টিমেরও কৃতিত্ব দিন।',
    },
    sample: {
      en: 'I led a team of [number] on [project] to [goal]. I split the work by strengths, held short weekly check-ins and, when [problem] came up, I [action]. We delivered [outcome].',
      bn: 'আমি [সংখ্যা] জনের টিম নিয়ে [প্রজেক্ট]-এর [লক্ষ্য] অর্জনে নেতৃত্ব দিয়েছি। কাজ দক্ষতা অনুযায়ী ভাগ করেছি, সাপ্তাহিক ছোট বৈঠক রেখেছি, আর [সমস্যা] এলে আমি [কাজ] করেছি। আমরা [ফলাফল] দিয়েছি।',
    },
    mistakes: [
      { en: 'Saying "I did everything myself".', bn: '"সবকিছু আমি নিজেই করেছি" বলা।' },
    ],
    followUps: [
      { en: 'How did you deal with a team member who was not performing?', bn: 'কাজে পিছিয়ে থাকা সদস্যকে কীভাবে সামলেছেন?' },
    ],
  },
  {
    id: 'multiple-deadlines',
    sectors: ANY_SECTOR,
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'You have three urgent tasks and time for only two. What do you do?', bn: 'তিনটি জরুরি কাজ, সময় আছে দুটির। আপনি কী করবেন?' },
    why: {
      en: 'There is no single right task. They test how you prioritise and whether you communicate.',
      bn: 'এর কোনো একটি সঠিক উত্তর নেই। আপনি কীভাবে অগ্রাধিকার ঠিক করেন এবং কথা বলেন কি না, সেটাই পরীক্ষা।',
    },
    how: {
      en: 'Say how you judge priority (deadline, impact, who is waiting), then say you will tell your manager about the third and ask for help or a new date.',
      bn: 'অগ্রাধিকারের মাপকাঠি বলুন (ডেডলাইন, প্রভাব, কে অপেক্ষা করছে), তারপর বলুন তৃতীয় কাজটি নিয়ে আপনি ম্যানেজারকে জানাবেন এবং সাহায্য বা নতুন তারিখ চাইবেন।',
    },
    sample: {
      en: 'I would rank them by deadline and impact, start with the two that matter most, and immediately tell my manager that the third needs help or a new date, so nothing fails silently.',
      bn: 'আমি ডেডলাইন ও প্রভাব দেখে সাজাব, সবচেয়ে গুরুত্বপূর্ণ দুটি দিয়ে শুরু করব, এবং তৃতীয়টির জন্য সাহায্য বা নতুন তারিখ লাগবে তা সঙ্গে সঙ্গে ম্যানেজারকে জানাব, যাতে কিছু নীরবে ব্যর্থ না হয়।',
    },
    mistakes: [
      { en: 'Promising to finish all three without a plan.', bn: 'পরিকল্পনা ছাড়াই তিনটিই শেষ করার প্রতিশ্রুতি দেওয়া।' },
      { en: 'Quietly dropping one task and telling nobody.', bn: 'কাউকে না জানিয়ে চুপচাপ একটি কাজ বাদ দেওয়া।' },
    ],
    followUps: [
      { en: 'What if your manager says all three are equally important?', bn: 'ম্যানেজার যদি বলেন তিনটিই সমান জরুরি?' },
    ],
  },
];
