// Types for the interview-questions hub (/interview-questions-bangladesh).
// Content lives in shared/interviewQ*.ts (questions) and shared/interviewPage.ts (page copy and SEO).

export interface Bi { en: string; bn: string }

export type Sector = 'bank' | 'corporate' | 'ngo' | 'govt' | 'it' | 'rmg' | 'teaching';
export type QType = 'intro' | 'motivation' | 'behavioral' | 'situational' | 'technical' | 'offer';
export type Level = 'fresher' | 'mid' | 'senior';

export interface InterviewQ {
  /** URL-safe id, also the deep-link anchor: /interview-questions-bangladesh#q-<id> */
  id: string;
  sectors: Sector[];
  type: QType;
  levels: Level[];
  q: Bi;
  /** What the interviewer is really checking. */
  why: Bi;
  /** How to build the answer. */
  how: Bi;
  /** A template answer. Square brackets are placeholders for the candidate's own facts. */
  sample: Bi;
  mistakes: Bi[];
  followUps: Bi[];
}

export const SECTOR_LABELS: Record<Sector, Bi> = {
  bank: { en: 'Bank', bn: 'ব্যাংক' },
  corporate: { en: 'Corporate / MNC', bn: 'কর্পোরেট / MNC' },
  ngo: { en: 'NGO', bn: 'এনজিও' },
  govt: { en: 'Govt / BCS', bn: 'সরকারি / বিসিএস' },
  it: { en: 'IT', bn: 'আইটি' },
  rmg: { en: 'RMG / Merchandising', bn: 'আরএমজি / মার্চেন্ডাইজিং' },
  teaching: { en: 'Teaching', bn: 'শিক্ষকতা' },
};

export const TYPE_LABELS: Record<QType, Bi> = {
  intro: { en: 'Introduction', bn: 'পরিচয়' },
  motivation: { en: 'Motivation', bn: 'আগ্রহ ও লক্ষ্য' },
  behavioral: { en: 'Behavioural', bn: 'আচরণগত' },
  situational: { en: 'Situational', bn: 'পরিস্থিতিভিত্তিক' },
  technical: { en: 'Technical / role', bn: 'টেকনিক্যাল / পদভিত্তিক' },
  offer: { en: 'Salary & joining', bn: 'বেতন ও যোগদান' },
};

export const LEVEL_LABELS: Record<Level, Bi> = {
  fresher: { en: 'Fresher', bn: 'ফ্রেশার' },
  mid: { en: 'Mid-level', bn: 'মধ্যম স্তর' },
  senior: { en: 'Senior', bn: 'সিনিয়র' },
};

export const SECTORS = Object.keys(SECTOR_LABELS) as Sector[];
export const QTYPES = Object.keys(TYPE_LABELS) as QType[];
export const LEVELS = Object.keys(LEVEL_LABELS) as Level[];

/** Tag for questions every candidate can be asked, whatever the sector. */
export const ANY_SECTOR: Sector[] = ['bank', 'corporate', 'ngo', 'govt', 'it', 'rmg', 'teaching'];
export const ANY_LEVEL: Level[] = ['fresher', 'mid', 'senior'];
