// Shared 11-sector list for job alert subscriptions (used by src/components/JobAlertCard.tsx and server/jobAlerts.ts).

export const JOB_ALERT_SECTORS = [
  { id: 'all', en: 'All 11 Sectors (Daily Digest)', bn: 'সব ১১টি সেক্টর (সকল চাকরির খবর)' },
  { id: 'govt', en: 'Govt Ministries & Teletalk', bn: 'সরকারি মন্ত্রণালয় ও টেলিটক' },
  { id: 'bcs', en: 'BCS & Commissions (BPSC)', bn: 'বিসিএস ও সরকারি কমিশন' },
  { id: 'bank-govt', en: 'Govt & Specialized Banks (BSC)', bn: 'সরকারি ও বিশেষায়িত ব্যাংক' },
  { id: 'bank-private', en: 'Private Banks & NBFIs', bn: 'প্রাইভেট ব্যাংক ও আর্থিক প্রতিষ্ঠান' },
  { id: 'ngo', en: 'NGO & Development (BRAC / INGO)', bn: 'এনজিও ও উন্নয়ন সংস্থা' },
  { id: 'pharma', en: 'Pharmaceuticals & Biotech', bn: 'ফার্মাসিউটিক্যালস (ওষুধ শিল্প)' },
  { id: 'healthcare', en: 'Healthcare & Hospitals', bn: 'স্বাস্থ্যসেবা ও হাসপাতাল (Health)' },
  { id: 'rmg', en: 'RMG, Textiles & Merchandising', bn: 'গার্মেন্টস ও মার্চেন্ডাইজিং' },
  { id: 'defense', en: 'Defense, Police & Aviation', bn: 'প্রতিরক্ষা, পুলিশ ও এভিয়েশন' },
  { id: 'overseas', en: 'Overseas Govt Jobs (BOESL / BMET)', bn: 'বিদেশ ও BOESL (সরকারিভাবে)' },
  { id: 'tech-corp', en: 'Telecom, Tech & Corporates', bn: 'টেলিকম, আইটি ও কর্পোরেট গ্রুপ' },
] as const;

export type JobAlertSectorId = (typeof JOB_ALERT_SECTORS)[number]['id'];

export const VALID_ALERT_SECTORS = new Set<string>(JOB_ALERT_SECTORS.map((s) => s.id));
