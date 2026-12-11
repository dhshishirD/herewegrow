// Interview questions, part 3: bank, government / BCS viva and NGO.
// Sample answers are TEMPLATES ([brackets] = the candidate's own facts). Banking rules, rates and recruitment steps change,
// so technical answers describe the idea only and tell the candidate to check the current circular or Bangladesh Bank rules.

import { ANY_LEVEL, type InterviewQ } from './interviewTypes';

export const Q_BANK: InterviewQ[] = [
  {
    id: 'why-banking',
    sectors: ['bank'],
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Why do you want a career in banking?', bn: 'আপনি ব্যাংকিংয়ে ক্যারিয়ার গড়তে চান কেন?' },
    why: {
      en: 'Banks want people who understand the work and will stay, not those who applied because the job is "safe".',
      bn: 'ব্যাংক এমন মানুষ চায় যারা কাজটি বোঝেন এবং থাকবেন, শুধু "নিরাপদ চাকরি" ভেবে আবেদন করেননি।',
    },
    how: {
      en: 'Link your studies or experience to a real part of banking (customer service, credit, trade, digital banking) and show you know what a first-year officer actually does.',
      bn: 'আপনার পড়াশোনা বা অভিজ্ঞতাকে ব্যাংকিংয়ের একটি আসল অংশের (গ্রাহকসেবা, ক্রেডিট, ট্রেড, ডিজিটাল ব্যাংকিং) সাথে যুক্ত করুন এবং একজন নতুন অফিসার আসলে কী করেন সেটা যে জানেন তা দেখান।',
    },
    sample: {
      en: 'I studied [subject] and enjoyed [area such as credit analysis or customer problem-solving]. Banking lets me use that every day while learning how businesses and families manage money, and I want to grow through [programme or path].',
      bn: 'আমি [বিষয়] পড়েছি এবং [ক্ষেত্র, যেমন ক্রেডিট বিশ্লেষণ বা গ্রাহকের সমস্যা সমাধান] আমার ভালো লেগেছে। ব্যাংকিংয়ে প্রতিদিন তা কাজে লাগানোর পাশাপাশি ব্যবসা ও পরিবার কীভাবে অর্থ সামলায় তা শেখা যায়, আর আমি [কর্মসূচি বা পথ] ধরে এগোতে চাই।',
    },
    mistakes: [
      { en: 'Saying you want it for job security, a good salary or prestige.', bn: 'চাকরির নিরাপত্তা, ভালো বেতন বা মর্যাদার জন্য চান বলা।' },
    ],
    followUps: [
      { en: 'Which bank products do you know best?', bn: 'ব্যাংকের কোন পণ্যগুলো আপনি সবচেয়ে ভালো জানেন?' },
      { en: 'How do you see digital banking changing this job?', bn: 'ডিজিটাল ব্যাংকিং এই কাজকে কীভাবে বদলে দিচ্ছে বলে মনে করেন?' },
    ],
  },
  {
    id: 'angry-customer',
    sectors: ['bank', 'corporate'],
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'A customer is angry and shouting at the counter. What do you do?', bn: 'একজন গ্রাহক রেগে গিয়ে কাউন্টারে চিৎকার করছেন। আপনি কী করবেন?' },
    why: {
      en: 'Customer-facing roles need calm under pressure and a clear way to turn a complaint into a solution.',
      bn: 'গ্রাহকমুখী পদে চাপের মধ্যেও শান্ত থাকা এবং অভিযোগকে সমাধানে বদলানোর স্পষ্ট উপায় থাকতে হয়।',
    },
    how: {
      en: 'Stay calm, listen without interrupting, acknowledge the problem, fix what is in your authority, and escalate the rest to your supervisor, keeping the customer informed.',
      bn: 'শান্ত থাকুন, না থামিয়ে শুনুন, সমস্যাটি স্বীকার করুন, আপনার ক্ষমতার মধ্যে যা পারেন ঠিক করুন, বাকিটা সুপারভাইজারের কাছে পাঠান এবং গ্রাহককে জানিয়ে রাখুন।',
    },
    sample: {
      en: 'I would stay calm and let them finish, then say I understand the problem and I will help. I would solve what I am authorised to, escalate the rest to my supervisor and tell the customer what happens next and when.',
      bn: 'আমি শান্ত থাকব এবং তাঁকে কথা শেষ করতে দেব, তারপর বলব সমস্যাটি আমি বুঝেছি এবং সাহায্য করব। আমার এখতিয়ারে যা আছে সমাধান করব, বাকিটা সুপারভাইজারকে জানাব, আর গ্রাহককে বলব এরপর কী হবে এবং কখন।',
    },
    mistakes: [
      { en: 'Arguing back or saying "it is the rule" and nothing else.', bn: 'তর্ক করা, বা শুধু "এটাই নিয়ম" বলে থেমে যাওয়া।' },
      { en: 'Promising something you have no authority to give.', bn: 'যা দেওয়ার এখতিয়ার নেই তার প্রতিশ্রুতি দেওয়া।' },
    ],
    followUps: [
      { en: 'What if the customer is right and the bank made the mistake?', bn: 'গ্রাহক ঠিক এবং ভুলটা ব্যাংকের হলে?' },
    ],
  },
  {
    id: 'what-is-kyc',
    sectors: ['bank'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'What is KYC and why is it important?', bn: 'KYC কী এবং এটি কেন গুরুত্বপূর্ণ?' },
    why: {
      en: 'A basic banking-compliance question. It shows whether you understand why banks verify customers.',
      bn: 'ব্যাংকিং কমপ্লায়েন্সের মৌলিক প্রশ্ন। ব্যাংক কেন গ্রাহককে যাচাই করে, তা আপনি বোঝেন কি না এটি দেখায়।',
    },
    how: {
      en: 'Define it, give the purpose (preventing fraud, money laundering and misuse of accounts) and one example. Say that exact rules come from Bangladesh Bank and the bank\'s own policy.',
      bn: 'সংজ্ঞা দিন, উদ্দেশ্য বলুন (জালিয়াতি, মানি লন্ডারিং ও অ্যাকাউন্টের অপব্যবহার ঠেকানো) এবং একটি উদাহরণ দিন। বলুন যে নির্দিষ্ট নিয়ম বাংলাদেশ ব্যাংক ও ব্যাংকের নিজস্ব নীতি থেকে আসে।',
    },
    sample: {
      en: 'KYC means Know Your Customer. Before opening an account the bank verifies who the customer is, for example with identity and address documents and the purpose of the account. It helps prevent fraud and money laundering. The exact requirements follow Bangladesh Bank guidelines and the bank\'s policy.',
      bn: 'KYC মানে Know Your Customer। অ্যাকাউন্ট খোলার আগে ব্যাংক যাচাই করে গ্রাহক আসলে কে, যেমন পরিচয় ও ঠিকানার কাগজপত্র এবং অ্যাকাউন্টের উদ্দেশ্য দেখে। এটি জালিয়াতি ও মানি লন্ডারিং ঠেকাতে সাহায্য করে। নির্দিষ্ট শর্ত বাংলাদেশ ব্যাংকের নির্দেশনা ও ব্যাংকের নীতি অনুযায়ী হয়।',
    },
    mistakes: [
      { en: 'Memorising the full form but not the purpose.', bn: 'পূর্ণরূপ মুখস্থ কিন্তু উদ্দেশ্য না জানা।' },
    ],
    followUps: [
      { en: 'What is AML, and how is it related to KYC?', bn: 'AML কী এবং KYC-র সাথে এর সম্পর্ক কী?' },
    ],
  },
  {
    id: 'crr-vs-slr',
    sectors: ['bank'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'What is the difference between CRR and SLR?', bn: 'CRR আর SLR-এর পার্থক্য কী?' },
    why: {
      en: 'A common banking-viva question that tests whether you know the central bank\'s tools for managing liquidity.',
      bn: 'ব্যাংকিং ভাইভার প্রচলিত প্রশ্ন। কেন্দ্রীয় ব্যাংকের তারল্য নিয়ন্ত্রণের হাতিয়ার আপনি জানেন কি না, সেটা যাচাই করে।',
    },
    how: {
      en: 'Give one line for each and one line for the difference. Do not quote percentages from memory; rates are set by Bangladesh Bank and change, so say that.',
      bn: 'প্রতিটির জন্য এক লাইন এবং পার্থক্যের জন্য এক লাইন বলুন। মুখস্থ শতাংশ বলবেন না। হার বাংলাদেশ ব্যাংক ঠিক করে এবং তা বদলায়, এ কথা বলুন।',
    },
    sample: {
      en: 'CRR, the cash reserve requirement, is the part of deposits a bank must keep with the central bank. SLR, the statutory liquidity requirement, is the part it must hold in approved liquid assets such as cash and government securities. The rates are set by Bangladesh Bank and can change.',
      bn: 'CRR (ক্যাশ রিজার্ভ রিকোয়ারমেন্ট) হলো আমানতের যে অংশ ব্যাংককে কেন্দ্রীয় ব্যাংকে জমা রাখতে হয়। SLR (স্ট্যাটুটরি লিকুইডিটি রিকোয়ারমেন্ট) হলো যে অংশ নগদ ও সরকারি সিকিউরিটির মতো অনুমোদিত তরল সম্পদে রাখতে হয়। হার বাংলাদেশ ব্যাংক নির্ধারণ করে এবং তা বদলাতে পারে।',
    },
    mistakes: [
      { en: 'Quoting an old percentage as if it is current.', bn: 'পুরোনো শতাংশকে চলতি হিসেবে বলা।' },
    ],
    followUps: [
      { en: 'Why would a central bank change these rates?', bn: 'কেন্দ্রীয় ব্যাংক কেন এই হার বদলায়?' },
    ],
  },
  {
    id: 'letter-of-credit',
    sectors: ['bank', 'rmg', 'corporate'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'What is a letter of credit (LC)?', bn: 'লেটার অব ক্রেডিট (এলসি) কী?' },
    why: {
      en: 'Trade finance matters in Bangladesh banking and in RMG exports and imports, so this is asked in bank, merchandising and commercial roles.',
      bn: 'বাংলাদেশের ব্যাংকিং এবং আরএমজি আমদানি-রপ্তানিতে ট্রেড ফাইন্যান্স গুরুত্বপূর্ণ, তাই ব্যাংক, মার্চেন্ডাইজিং ও কমার্শিয়াল পদে এটি জিজ্ঞেস করা হয়।',
    },
    how: {
      en: 'Define it in one sentence, name the main parties (buyer or applicant, issuing bank, seller or beneficiary), and say why it reduces risk for both sides.',
      bn: 'এক বাক্যে সংজ্ঞা দিন, প্রধান পক্ষগুলোর (ক্রেতা বা আবেদনকারী, ইস্যুকারী ব্যাংক, বিক্রেতা বা সুবিধাভোগী) নাম বলুন, এবং কেন এটি দুই পক্ষেরই ঝুঁকি কমায় তা বলুন।',
    },
    sample: {
      en: 'A letter of credit is a bank\'s written promise, issued at the buyer\'s request, to pay the seller when the seller presents documents that comply with the LC terms. It reduces risk for both sides: the seller is assured of payment and the buyer pays only against the agreed documents.',
      bn: 'লেটার অব ক্রেডিট হলো ক্রেতার অনুরোধে ব্যাংকের দেওয়া লিখিত প্রতিশ্রুতি যে বিক্রেতা এলসি-র শর্ত মেনে কাগজপত্র দাখিল করলে ব্যাংক টাকা দেবে। এতে দুই পক্ষেরই ঝুঁকি কমে: বিক্রেতা পেমেন্টের নিশ্চয়তা পান, আর ক্রেতা শুধু সম্মত কাগজপত্রের বিপরীতে টাকা দেন।',
    },
    mistakes: [
      { en: 'Mixing up the applicant and the beneficiary.', bn: 'আবেদনকারী ও সুবিধাভোগী গুলিয়ে ফেলা।' },
    ],
    followUps: [
      { en: 'What is a back-to-back LC, and why is it common in garments?', bn: 'ব্যাক-টু-ব্যাক এলসি কী এবং গার্মেন্টসে এটি কেন প্রচলিত?' },
    ],
  },
];

export const Q_GOVT: InterviewQ[] = [
  {
    id: 'why-government-service',
    sectors: ['govt'],
    type: 'motivation',
    levels: ANY_LEVEL,
    q: { en: 'Why do you want to join government service?', bn: 'আপনি সরকারি চাকরিতে আসতে চান কেন?' },
    why: {
      en: 'The board wants to hear public-service motivation, not only job security. This is one of the most common viva questions.',
      bn: 'বোর্ড শুধু চাকরির নিরাপত্তা নয়, জনসেবার মানসিকতা শুনতে চায়। এটি ভাইভার সবচেয়ে প্রচলিত প্রশ্নগুলোর একটি।',
    },
    how: {
      en: 'Be sincere and humble. Link your background or studies to a way you want to serve people, and avoid criticising the system or mentioning perks.',
      bn: 'আন্তরিক ও বিনয়ী থাকুন। আপনার পটভূমি বা পড়াশোনার সাথে মানুষের সেবার একটি পথ যুক্ত করুন। ব্যবস্থার সমালোচনা বা সুযোগ-সুবিধার কথা এড়িয়ে চলুন।',
    },
    sample: {
      en: 'I studied [subject] and have seen [real experience of public service or a local problem]. In government service I can work directly on [area] and help policy reach ordinary people, which is the contribution I want to make.',
      bn: 'আমি [বিষয়] পড়েছি এবং [জনসেবা বা স্থানীয় সমস্যা নিয়ে আসল অভিজ্ঞতা] দেখেছি। সরকারি চাকরিতে আমি সরাসরি [ক্ষেত্র]-এ কাজ করে নীতি সাধারণ মানুষের কাছে পৌঁছে দিতে সাহায্য করতে পারব, আর এটাই আমার অবদান রাখার ইচ্ছা।',
    },
    mistakes: [
      { en: 'Mentioning power, status, quota or perks.', bn: 'ক্ষমতা, মর্যাদা, কোটা বা সুযোগ-সুবিধার কথা বলা।' },
      { en: 'Slogans with no personal link to the answer.', bn: 'নিজের সাথে সম্পর্কহীন স্লোগান বলা।' },
    ],
    followUps: [
      { en: 'What challenges do you expect in public service?', bn: 'জনপ্রশাসনে কী কী চ্যালেঞ্জ আশা করেন?' },
    ],
  },
  {
    id: 'why-this-cadre',
    sectors: ['govt'],
    type: 'motivation',
    levels: ['fresher', 'mid'],
    q: { en: 'Why did you choose this cadre or post?', bn: 'আপনি এই ক্যাডার বা পদ বেছে নিলেন কেন?' },
    why: {
      en: 'For BCS-type vivas the board checks that your preference list is thought out, not random.',
      bn: 'বিসিএস ধরনের ভাইভায় বোর্ড দেখে আপনার পছন্দক্রম ভেবেচিন্তে সাজানো কি না, এলোমেলো নয় তো।',
    },
    how: {
      en: 'Say what the cadre does, link it to your education or interest, and show you know the work. Be ready to explain your second and third choice too.',
      bn: 'ক্যাডারটি কী কাজ করে বলুন, আপনার শিক্ষা বা আগ্রহের সাথে যুক্ত করুন এবং কাজ সম্পর্কে ধারণা দেখান। দ্বিতীয় ও তৃতীয় পছন্দও ব্যাখ্যা করতে প্রস্তুত থাকুন।',
    },
    sample: {
      en: 'My first choice is [cadre] because its work in [area] matches my background in [subject]. I have read about [specific duty], and I understand the role is mainly [responsibility]. My other choices follow the same interest in [theme].',
      bn: 'আমার প্রথম পছন্দ [ক্যাডার], কারণ [ক্ষেত্র]-এর এর কাজ আমার [বিষয়]-এর পটভূমির সাথে মেলে। আমি [নির্দিষ্ট দায়িত্ব] সম্পর্কে পড়েছি এবং বুঝি যে পদটির প্রধান দায়িত্ব [দায়িত্ব]। আমার অন্য পছন্দগুলোও [বিষয়]-এর প্রতি একই আগ্রহ থেকে এসেছে।',
    },
    mistakes: [
      { en: 'Not knowing what the cadre actually does.', bn: 'ক্যাডার আসলে কী করে সেটাই না জানা।' },
    ],
    followUps: [
      { en: 'If you get your last choice, will you still serve with full commitment?', bn: 'শেষ পছন্দেরটি পেলেও কি পূর্ণ আন্তরিকতায় কাজ করবেন?' },
    ],
  },
  {
    id: 'illegal-order-ethics',
    sectors: ['govt', 'bank'],
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'Your superior orders you to do something against the rules. What do you do?', bn: 'আপনার ঊর্ধ্বতন কর্মকর্তা নিয়মবহির্ভূত কিছু করতে বললেন। আপনি কী করবেন?' },
    why: {
      en: 'A test of integrity and judgement. They want a respectful way to say no, not rebellion and not blind obedience.',
      bn: 'সততা ও বিচারবুদ্ধির পরীক্ষা। তারা চান সম্মানজনকভাবে না বলার উপায়, বিদ্রোহও নয়, অন্ধ আনুগত্যও নয়।',
    },
    how: {
      en: 'Clarify politely, explain the rule or law, ask for the instruction in writing, and if pressure continues use the proper channel such as a higher authority or the compliance or vigilance unit.',
      bn: 'বিনয়ের সাথে স্পষ্ট করে জিজ্ঞেস করুন, নিয়ম বা আইন ব্যাখ্যা করুন, লিখিত নির্দেশ চান, এবং চাপ চলতে থাকলে সঠিক পথে যান, যেমন উচ্চতর কর্তৃপক্ষ বা কমপ্লায়েন্স বা ভিজিল্যান্স শাখা।',
    },
    sample: {
      en: 'I would respectfully explain that the instruction conflicts with [rule or law], and ask for it in writing. I would offer a lawful alternative. If the pressure continued, I would report it through the proper channel instead of acting against the rules.',
      bn: 'আমি বিনয়ের সাথে বলব যে নির্দেশটি [নিয়ম বা আইন]-এর সাথে সাংঘর্ষিক এবং লিখিতভাবে চাইব। বৈধ একটি বিকল্প প্রস্তাব করব। চাপ চলতে থাকলে নিয়ম ভেঙে কাজ না করে সঠিক পথে বিষয়টি জানাব।',
    },
    mistakes: [
      { en: 'Saying "I would obey, they are my boss".', bn: '"আমি মেনে নেব, তিনি আমার বস" বলা।' },
      { en: 'An angry or accusing tone toward the superior.', bn: 'ঊর্ধ্বতনের প্রতি রাগী বা অভিযোগের সুর।' },
    ],
    followUps: [
      { en: 'What if your colleagues are already doing it?', bn: 'সহকর্মীরা ইতিমধ্যে এটা করে থাকলে?' },
    ],
  },
  {
    id: 'current-issue-opinion',
    sectors: ['govt'],
    type: 'situational',
    levels: ANY_LEVEL,
    q: { en: 'What is your opinion on a major current national issue?', bn: 'দেশের একটি বড় সমসাময়িক বিষয়ে আপনার মত কী?' },
    why: {
      en: 'They test awareness, balanced thinking and whether you can discuss a sensitive topic calmly without taking sides.',
      bn: 'সচেতনতা, ভারসাম্যপূর্ণ চিন্তা এবং সংবেদনশীল বিষয়ে পক্ষ না নিয়ে শান্তভাবে আলোচনা করতে পারেন কি না, সেটা যাচাই করা হয়।',
    },
    how: {
      en: 'State the facts you actually know, give both the benefit and the challenge, suggest one practical step, and avoid party politics. If you do not know much, say so and explain what you do know.',
      bn: 'যে তথ্য সত্যিই জানেন তা বলুন, সুবিধা ও চ্যালেঞ্জ দুটোই বলুন, একটি বাস্তব পদক্ষেপ প্রস্তাব করুন এবং দলীয় রাজনীতি এড়িয়ে চলুন। বেশি না জানলে তা বলুন এবং যা জানেন তা ব্যাখ্যা করুন।',
    },
    sample: {
      en: 'As I understand it, [issue] matters because [reason]. It helps [benefit] but also raises [challenge]. One practical step could be [step]. I would want to read more from official data before saying more.',
      bn: 'আমার বোঝামতে [বিষয়]-টি গুরুত্বপূর্ণ কারণ [কারণ]। এটি [সুবিধা] দেয়, তবে [চ্যালেঞ্জ]-ও তৈরি করে। একটি বাস্তব পদক্ষেপ হতে পারে [পদক্ষেপ]। আরও বলার আগে সরকারি তথ্য থেকে আরও পড়ে নিতে চাই।',
    },
    mistakes: [
      { en: 'Taking a political side or using strong language.', bn: 'রাজনৈতিক পক্ষ নেওয়া বা কড়া ভাষা ব্যবহার করা।' },
      { en: 'Quoting figures you are not sure about.', bn: 'যে সংখ্যা সম্পর্কে নিশ্চিত নন তা বলা।' },
    ],
    followUps: [
      { en: 'What would you do if you were in charge of solving it?', bn: 'সমাধানের দায়িত্ব আপনার হলে কী করতেন?' },
    ],
  },
  {
    id: 'family-and-hometown',
    sectors: ['govt'],
    type: 'intro',
    levels: ['fresher', 'mid'],
    q: { en: 'Tell us about your family and your home district', bn: 'আপনার পরিবার ও নিজ জেলা সম্পর্কে বলুন' },
    why: {
      en: 'In many government vivas this is an easy warm-up that also shows how well you know your own background.',
      bn: 'সরকারি ভাইভায় এটি প্রায়ই সহজ ওয়ার্ম-আপ প্রশ্ন, যা নিজের পটভূমি আপনি কতটা জানেন তাও দেখায়।',
    },
    how: {
      en: 'Keep it short and factual. Know one or two real facts about your district (history, rivers, products, notable places). Share only what you are comfortable with.',
      bn: 'সংক্ষিপ্ত ও তথ্যভিত্তিক থাকুন। নিজ জেলা সম্পর্কে একটি-দুটি আসল তথ্য জানুন (ইতিহাস, নদী, পণ্য, উল্লেখযোগ্য স্থান)। যতটুকু বলতে স্বচ্ছন্দ ততটুকুই বলুন।',
    },
    sample: {
      en: 'I am from [district]. My father is a [occupation] and my mother is [occupation]; I have [number] siblings. My district is known for [real fact], and I studied [subject] at [university].',
      bn: 'আমার বাড়ি [জেলা]। বাবা [পেশা], মা [পেশা]; আমরা [সংখ্যা] ভাইবোন। আমার জেলা [আসল তথ্য]-র জন্য পরিচিত, আর আমি [বিশ্ববিদ্যালয়]-এ [বিষয়] পড়েছি।',
    },
    mistakes: [
      { en: 'Not knowing basic facts about your own district.', bn: 'নিজের জেলা সম্পর্কে মৌলিক তথ্য না জানা।' },
    ],
    followUps: [
      { en: 'What is the biggest problem in your district and what would you do about it?', bn: 'আপনার জেলার সবচেয়ে বড় সমস্যা কী এবং আপনি কী করতেন?' },
    ],
  },
];

export const Q_NGO: InterviewQ[] = [
  {
    id: 'ngo-field-readiness',
    sectors: ['ngo'],
    type: 'offer',
    levels: ANY_LEVEL,
    q: { en: 'Are you comfortable with field visits and postings outside Dhaka?', bn: 'আপনি কি ফিল্ড ভিজিট ও ঢাকার বাইরে পোস্টিংয়ে স্বচ্ছন্দ?' },
    why: {
      en: 'Much NGO work happens in districts, upazilas and communities, often in basic conditions, so they screen for real readiness.',
      bn: 'এনজিওর অনেক কাজ জেলা, উপজেলা ও কমিউনিটিতে হয়, অনেক সময় সীমিত সুবিধায়। তাই তারা সত্যিকারের প্রস্তুতি যাচাই করে।',
    },
    how: {
      en: 'Say yes only if it is true, and add proof such as volunteering or travel. If you have a limit, be honest early.',
      bn: 'সত্যি হলেই "হ্যাঁ" বলুন এবং স্বেচ্ছাসেবা বা ভ্রমণের মতো প্রমাণ যোগ করুন। কোনো সীমাবদ্ধতা থাকলে শুরুতেই সৎভাবে বলুন।',
    },
    sample: {
      en: 'Yes. I am comfortable with regular field visits and district postings. During university I volunteered in [programme] outside Dhaka, so I am used to simple conditions and working with local communities.',
      bn: 'জি। নিয়মিত ফিল্ড ভিজিট ও জেলায় পোস্টিংয়ে আমি স্বচ্ছন্দ। বিশ্ববিদ্যালয়ে আমি ঢাকার বাইরে [কর্মসূচি]-তে স্বেচ্ছাসেবা করেছি, তাই সীমিত সুবিধায় এবং স্থানীয় মানুষের সাথে কাজ করতে অভ্যস্ত।',
    },
    mistakes: [
      { en: 'Saying yes to everything, then declining after the offer.', bn: 'সবকিছুতে "হ্যাঁ" বলে অফারের পর অস্বীকার করা।' },
    ],
    followUps: [
      { en: 'How would you handle a safety concern in the field?', bn: 'মাঠে নিরাপত্তার সমস্যা হলে কীভাবে সামলাবেন?' },
    ],
  },
  {
    id: 'ngo-data-accuracy',
    sectors: ['ngo'],
    type: 'technical',
    levels: ['fresher', 'mid'],
    q: { en: 'How do you make sure your field data and reports are accurate?', bn: 'আপনার মাঠের তথ্য ও রিপোর্ট যে নির্ভুল, তা কীভাবে নিশ্চিত করেন?' },
    why: {
      en: 'Donors depend on accurate monitoring data, so reliable reporting is a core NGO skill.',
      bn: 'ডোনাররা নির্ভুল মনিটরিং তথ্যের ওপর নির্ভর করে, তাই নির্ভরযোগ্য রিপোর্টিং এনজিওর মূল দক্ষতা।',
    },
    how: {
      en: 'Describe a simple process: clear forms, checking entries the same day, spot checks or double entry, and keeping records. Give one real example.',
      bn: 'একটি সহজ প্রক্রিয়া বলুন: স্পষ্ট ফর্ম, একই দিনে তথ্য যাচাই, ঝটিতি পরীক্ষা বা ডাবল এন্ট্রি, এবং নথি সংরক্ষণ। একটি আসল উদাহরণ দিন।',
    },
    sample: {
      en: 'I use a clear form, check each entry the same day, and compare a sample against the original records. When I collected [data] for [project], I found [error] and corrected it before it went into the report.',
      bn: 'আমি স্পষ্ট ফর্ম ব্যবহার করি, প্রতিটি এন্ট্রি একই দিনে যাচাই করি এবং একটি নমুনা মূল নথির সাথে মিলিয়ে দেখি। [প্রজেক্ট]-এর জন্য [তথ্য] সংগ্রহের সময় আমি [ভুল] ধরেছি এবং রিপোর্টে যাওয়ার আগে ঠিক করেছি।',
    },
    mistakes: [
      { en: 'Saying "I am careful" with no actual method.', bn: 'কোনো পদ্ধতি ছাড়া শুধু "আমি সতর্ক" বলা।' },
    ],
    followUps: [
      { en: 'What would you do if you found a major error after submitting a report?', bn: 'রিপোর্ট জমা দেওয়ার পর বড় ভুল ধরা পড়লে কী করবেন?' },
    ],
  },
  {
    id: 'ngo-community-work',
    sectors: ['ngo'],
    type: 'behavioral',
    levels: ANY_LEVEL,
    q: { en: 'Describe how you worked with a community or difficult stakeholders', bn: 'কোনো কমিউনিটি বা কঠিন অংশীজনের সাথে কীভাবে কাজ করেছেন, বর্ণনা করুন' },
    why: {
      en: 'NGO projects succeed only when local people trust you, so listening and respect matter more than speeches.',
      bn: 'স্থানীয় মানুষ বিশ্বাস করলেই এনজিও প্রজেক্ট সফল হয়, তাই বক্তৃতার চেয়ে শোনা ও সম্মান বেশি গুরুত্বপূর্ণ।',
    },
    how: {
      en: 'Use STAR: who the group was, what they needed or resisted, how you listened and adapted, and what changed. Show respect for local knowledge.',
      bn: 'STAR পদ্ধতিতে বলুন: দলটি কারা ছিল, তাদের কী প্রয়োজন বা আপত্তি ছিল, আপনি কীভাবে শুনেছেন ও মানিয়ে নিয়েছেন, এবং কী বদলেছে। স্থানীয় জ্ঞানের প্রতি সম্মান দেখান।',
    },
    sample: {
      en: 'In [programme] some [group] were hesitant about [change]. I first listened to their concerns, worked with [local leader or volunteer], and adjusted [approach]. In the end [real result].',
      bn: '[কর্মসূচি]-তে [দল] [পরিবর্তন] নিয়ে দ্বিধায় ছিলেন। আমি প্রথমে তাঁদের উদ্বেগ শুনেছি, [স্থানীয় নেতা বা স্বেচ্ছাসেবক]-এর সাথে কাজ করেছি এবং [পদ্ধতি] বদলেছি। শেষে [আসল ফল] হয়েছে।',
    },
    mistakes: [
      { en: 'Describing locals as the problem or a "beneficiary only".', bn: 'স্থানীয়দের সমস্যা বা শুধু "সুবিধাভোগী" হিসেবে বর্ণনা করা।' },
    ],
    followUps: [
      { en: 'How do you handle someone who refuses to cooperate?', bn: 'কেউ সহযোগিতা না করলে কীভাবে সামলান?' },
    ],
  },
];
