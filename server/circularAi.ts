// Automated official circular fetcher + Workers AI extractor & long-form bilingual SEO writer.
// Never invents deadlines, salaries, or vacancies: missing facts default to "Not stated in circular" / "".

import { resolveEmployerLogo } from '../shared/circularPage';

export interface AiBinding {
  run: (
    model: string,
    input: {
      messages: { role: string; content: string }[];
      max_tokens?: number;
      temperature?: number;
      response_format?: { type: 'json_object' };
    },
  ) => Promise<unknown>;
}

export interface CircularDraftInput {
  link_url: string;
  link_title: string;
  source_name: string;
  source_url?: string;
  sector: string;
  raw_text?: string;
}

export interface CircularDraftResult {
  is_job_circular: boolean;
  employer: string;
  title_en: string;
  title_bn: string;
  vacancies: string;
  salary_text: string;
  education: string;
  experience: string;
  age_cutoff: string;
  deadline: string;
  location: string;
  logo_url: string;
  overview: string;
  selection_process: string;
  cv_tips: string;
  how_to_apply: string;
  skills: string[];
  documents: string[];
  faqs: { q: string; a: string }[];
}

export function htmlToPlainText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<(header|nav|footer|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|p|div|li|tr|h[1-6])[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

async function fetchCircularText(url: string): Promise<{ text: string; fetched: boolean }> {
  const candidates = url.startsWith('http://') ? [url.replace(/^http:\/\//i, 'https://'), url] : [url];
  for (const target of candidates) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(target, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; HereWeGrowJobBot/1.0; +https://herewegrow.pro)',
          Accept: 'text/html,application/xhtml+xml,text/plain',
        },
      });
      clearTimeout(timer);
      if (!res.ok) continue;
      const ct = res.headers.get('content-type') ?? '';
      if (ct.includes('pdf') || (!ct.includes('text') && !ct.includes('html') && !ct.includes('xml'))) {
        return { text: '', fetched: false };
      }
      const html = await res.text();
      const mainMatch = /<(main|article)\b[^>]*>([\s\S]*?)<\/\1>/i.exec(html);
      const mainPlain = mainMatch ? htmlToPlainText(mainMatch[2]) : '';
      const plain = (mainPlain.length > 300 ? mainPlain : htmlToPlainText(html)).slice(0, 12000);
      if (plain.length > 80) return { text: plain, fetched: true };
    } catch {
      // try next candidate
    }
  }
  return { text: '', fetched: false };
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const str = (v: unknown, fallback = '') => (typeof v === 'string' && v.trim() ? v.trim() : fallback);
const strArr = (v: unknown, fallback: string[]) =>
  Array.isArray(v)
    ? v
        .map((x) => (typeof x === 'string' ? x.trim() : ''))
        .filter(Boolean)
        .slice(0, 10)
    : fallback;

const NON_JOB_RE = /\b(election|ballot|voter|tender|rfq|eoi|privacy|terms|cookie|about us|contact us|login|sign in|sign up|forgot your password|forgot username|annual report|annual procurement|procurement plan|audit|procurement notice|deposit account|legal notice|capital market|press release|bill payment|agm|egm|general meeting|zero coupon bond|dividend|shareholders|credit card|apply for loans|loan application|important circulars of bangladesh bank|infectious disease surveillance|recover reg|uav\/?\s*drone|illegal forex|code of conduct|send a feedback|skill gap tool|united kingdom|united states|español|français|português)\b|নির্বাচন|খসড়া|খসড়া|মতামত|দরপত্র|টেন্ডার|বিধিমালা|আদালত আইন|সচরাচর জিজ্ঞাসা|সতর্কীকরণ|পুঁজিবাজার|বিনিয়োগকারী|বিনিয়োগকারী|এভসেক|এরোড্রাম/i;
const JOB_HINT_RE = /\b(job|jobs|career|careers|recruit|recruitment|vacancy|vacancies|hiring|apply|officer|engineer|manager|assistant|trainee|intern|nurse|doctor|pharmacist|instructor|teacher|circular)\b|নিয়োগ|নিয়োগ|চাকরি|সার্কুলার|পদ/i;

const GENERIC_NAV_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'for', 'to', 'in', 'on', 'at', 'by', 'with',
  'career', 'careers', 'circular', 'circulars', 'circuler', 'notice', 'notices', 'recruitment', 'recruitments',
  'vacancy', 'vacancies', 'job', 'jobs', 'apply', 'now', 'here', 'how', 'view', 'details',
  'more', 'read', 'learn', 'see', 'show', 'current', 'available', 'opening', 'openings',
  'opportunities', 'opportunity', 'archived', 'archive', 'office', 'order', 'posting', 'other',
  'all', 'find', 'search', 'explore', 'portal', 'external', 'internal', 'online', 'download',
  'pdf', 'ongoing', 'browse', 'home', 'page', 'login', 'admin', 'register', 'registration', 'new',
  'sign', 'up', 'forgot', 'password', 'username', 'verify', 'refund', 'payment', 'faq', 'faqs',
  'frequently', 'asked', 'questions', 'about', 'us', 'contact', 'privacy', 'policy', 'terms',
  'use', 'legal', 'tender', 'un', 'plan', 'your', 'profile', 'trends', 'skill', 'skills',
  'employment', 'reporting', 'appointment', 'guidance', 'application', 'erecruitment', 'status',
  'result', 'results', 'admit', 'card', 'applicants', 'copy', 'recover', 'reg', 'no', 'growth',
  'special', 'bank', 'sales',
  'সার্কুলার', 'বিজ্ঞপ্তি', 'নিয়োগ', 'নিয়োগের', 'বিধি', 'সংক্রান্ত', 'সচরাচর', 'জিজ্ঞাসা', 'বিস্তারিত', 'আবেদন', 'করুন', 'দেখুন', 'অন্যান্য', 'এসিআর', 'নোটিশ', 'বোর্ড',
]);

export function isGenericOrNonJobLead(title: string, url = ''): boolean {
  const cleanTitle = title.replace(/&amp;/gi, '&').replace(/&#0*38;/g, '&').trim();
  if (!cleanTitle || cleanTitle.length < 8) return true;
  if (/[{};]/.test(cleanTitle) || cleanTitle.startsWith('.')) return true;
  if (/^https?:\/\/(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url)) return true;
  const norm = cleanTitle.normalize('NFC').toLowerCase().replace(/[\s|–—/\\,&+?:()[\]*"'’]+/g, ' ').trim();
  const words = norm.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return true;
  if (words.every((w) => GENERIC_NAV_WORDS.has(w))) return true;
  if (/^(about |why join us|career advice|unicef careers home|europass |careers at |download .+ job application|bangladesh bank\s*bb|banker'?s selection committee)/i.test(norm)) return true;
  if (NON_JOB_RE.test(cleanTitle) && !/\b(officer|engineer|manager|assistant|trainee|intern|specialist|analyst|coordinator|consultant)\b/i.test(cleanTitle)) return true;
  return false;
}

export async function generateCircularDraft(
  ai: AiBinding | undefined,
  input: CircularDraftInput,
): Promise<{ draft: CircularDraftResult; fetchedChars: number; aiUsed: boolean; aiError?: string }> {
  if (isGenericOrNonJobLead(input.link_title, input.link_url) || (NON_JOB_RE.test(input.link_title) && !JOB_HINT_RE.test(input.link_title))) {
    return {
      draft: {
        is_job_circular: false,
        employer: input.source_name,
        title_en: input.link_title,
        title_bn: input.link_title,
        vacancies: '',
        salary_text: '',
        education: '',
        experience: '',
        age_cutoff: '',
        deadline: '',
        location: 'Bangladesh',
        logo_url: '',
        overview: '',
        selection_process: '',
        cv_tips: '',
        how_to_apply: '',
        skills: [],
        documents: [],
        faqs: [],
      },
      fetchedChars: 0,
      aiUsed: false,
    };
  }

  const manualText = (input.raw_text ?? '').trim().slice(0, 12000);
  const fetched = manualText ? { text: manualText, fetched: true } : await fetchCircularText(input.link_url);
  const logoUrl = resolveEmployerLogo('', input.source_url || input.link_url);

  const fallbackDraft: CircularDraftResult = {
    is_job_circular: true,
    employer: input.source_name,
    title_en: input.link_title,
    title_bn: `${input.source_name} নিয়োগ বিজ্ঞপ্তি — ${input.link_title}`,
    vacancies: 'Not stated in circular',
    salary_text: 'Not stated in circular',
    education: 'See official circular',
    experience: 'See official circular',
    age_cutoff: 'Not stated in circular',
    deadline: '',
    location: 'Bangladesh',
    logo_url: logoUrl,
    overview: `${input.source_name} (${input.sector}) সম্প্রতি "${input.link_title}" সংক্রান্ত বিজ্ঞপ্তি প্রকাশ করেছে। আগ্রহী ও যোগ্য প্রার্থীদের অফিসিয়াল ওয়েবসাইট থেকে মূল বিজ্ঞপ্তি যাচাই করে নির্ধারিত সময়ের মধ্যে আবেদন করার পরামর্শ দেওয়া হচ্ছে।`,
    selection_process: `প্রতিষ্ঠানের নীতিমালা অনুযায়ী লিখিত/MCQ পরীক্ষা অথবা সরাসরি সাক্ষাৎকারের (Viva) মাধ্যমে যোগ্য প্রার্থী নির্বাচন করা হতে পারে। সঠিক তারিখ ও সিলেবাসের জন্য অফিসিয়াল পোর্টাল নিয়মিত দেখুন।`,
    cv_tips: `আবেদনের আগে আপনার সিভিতে পদের সাথে প্রাসঙ্গিক শিক্ষাগত যোগ্যতা, অভিজ্ঞতা এবং মূল দক্ষতাগুলো বুলেট পয়েন্টে পরিষ্কারভাবে সাজান। অনলাইন ফর্মের ক্ষেত্রে ৩০০×৩০০ পিক্সেল ছবি ও ৩০০×৮০ পিক্সেল স্বাক্ষর প্রস্তুত রাখুন।`,
    how_to_apply: `1. অফিসিয়াল সার্কুলার লিংক (${input.link_url}) ভিজিট করুন।\n2. মূল বিজ্ঞপ্তির যোগ্যতা, বয়সসীমা ও প্রয়োজনীয় কাগজপত্র মিলিয়ে দেখুন।\n3. আপনার ATS-ফ্রেন্ডলি সিভি এবং ৩০০×৩০০ ছবি প্রস্তুত করে শেষ তারিখের আগেই আবেদন সম্পন্ন করুন।`,
    skills: ['Communication', 'MS Office', 'Problem Solving', 'Role-specific knowledge'],
    documents: ['Updated ATS CV (PDF)', '300×300 Photo & 300×80 Signature', 'NID Copy', 'Educational Certificates'],
    faqs: [],
  };

  if (!ai) {
    return { draft: fallbackDraft, fetchedChars: fetched.text.length, aiUsed: false };
  }

  const systemPrompt = `You are a senior Bangladeshi career editor and SEO specialist for HereWeGrow (herewegrow.pro).
Your task is to analyze an official employer job link and extracted page text, verify if it is a genuine job circular/career notice, extract ONLY factual details stated in the text, and write rich, high-value, non-thin bilingual (Bangla + English) career guidance.
STRICT RULES:
1. NEVER invent deadlines, salaries, vacancies, or qualifications not present in the source text. If deadline is not explicitly stated in YYYY-MM-DD or clear date format, return "" for deadline. If salary/vacancies/age are not stated, return "Not stated in circular".
2. Set "is_job_circular" to false ONLY if the page is clearly NOT a specific job/career/recruitment circular (e.g., generic navigation/menu links like "Career", "Notice", "Circular", "How to Apply", "View Details", privacy policy, contact page, login page, tender, election notice, or unrelated news/blog).
3. Write substantial, helpful, original editorial content for "overview" (2-3 paragraphs, ~180-250 words), "selection_process" (1-2 paragraphs, ~120-180 words), and "cv_tips" (1-2 paragraphs, ~120-180 words) tailored specifically to this employer and role in Bangladesh so the page is genuinely useful and never thin. Keep "location" concise (city/district, e.g., "Dhaka" or "Bangladesh", not a full street address). Do NOT generate FAQs whose answer is "Not stated in circular" or that duplicate the application deadline question.
4. Return ONLY valid JSON matching this exact schema, no markdown or commentary:
{
  "is_job_circular": true,
  "employer": "string",
  "title_en": "string",
  "title_bn": "string",
  "vacancies": "string",
  "salary_text": "string",
  "education": "string",
  "experience": "string",
  "age_cutoff": "string",
  "deadline": "YYYY-MM-DD or empty string",
  "location": "string",
  "overview": "string (natural Bangla with key English job terms)",
  "selection_process": "string (natural Bangla)",
  "cv_tips": "string (natural Bangla)",
  "how_to_apply": "string (3-5 numbered steps separated by \\n)",
  "skills": ["string"],
  "documents": ["string"],
  "faqs": [{"q": "string (Bangla)", "a": "string (Bangla)"}]
}`;

  const userPrompt = `Source Employer: ${input.source_name}
Sector: ${input.sector}
Link Title: ${input.link_title}
Circular URL: ${input.link_url}
Extracted Page Text (${fetched.fetched ? 'fetched live' : 'page text unavailable, infer carefully from title/employer without inventing dates/salaries'}):
${fetched.text || '(No text extracted — use only employer, sector, and link title; leave deadline as "" and salary/vacancies as "Not stated in circular".)'}`;

  const models = [
    '@cf/meta/llama-4-scout-17b-16e-instruct',
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/google/gemma-4-26b-a4b-it',
    '@cf/mistralai/mistral-small-3.1-24b-instruct',
  ];
  const errs: string[] = [];
  for (const model of models) {
    try {
      const res = (await ai.run(model, {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2800,
        temperature: 0.2,
        response_format: { type: 'json_object' },
      })) as { response?: unknown; choices?: { message?: { content?: string } }[] } | string;

      let parsed: Record<string, unknown> | null = null;
      if (typeof res === 'string') {
        parsed = extractJsonObject(res);
      } else if (res && typeof res.response === 'object' && res.response !== null && !Array.isArray(res.response)) {
        parsed = res.response as Record<string, unknown>;
      } else {
        const rawText =
          typeof res?.response === 'string'
            ? res.response
            : typeof res?.choices?.[0]?.message?.content === 'string'
              ? res.choices[0].message.content
              : '';
        parsed = extractJsonObject(rawText);
      }
      if (!parsed) {
        errs.push(`${model}: unparseable JSON`);
        continue;
      }

      const rawDeadline = str(parsed.deadline, '');
      const validDeadline = /^\d{4}-\d{2}-\d{2}$/.test(rawDeadline) ? rawDeadline : '';
      const faqs = Array.isArray(parsed.faqs)
        ? parsed.faqs
            .filter((f): f is { q: string; a: string } => {
              if (!f || typeof f !== 'object') return false;
              const q = (f as { q?: unknown }).q;
              const a = (f as { a?: unknown }).a;
              if (typeof q !== 'string' || typeof a !== 'string') return false;
              if (!q.trim() || !a.trim()) return false;
              if (/not stated|see official|জানা যায়নি/i.test(a)) return false;
              if (/শেষ তারিখ|deadline/i.test(q)) return false;
              return true;
            })
            .slice(0, 4)
        : [];

      return {
        draft: {
          is_job_circular: parsed.is_job_circular !== false,
          employer: str(parsed.employer, fallbackDraft.employer),
          title_en: str(parsed.title_en, fallbackDraft.title_en),
          title_bn: str(parsed.title_bn, fallbackDraft.title_bn),
          vacancies: str(parsed.vacancies, fallbackDraft.vacancies),
          salary_text: str(parsed.salary_text, fallbackDraft.salary_text),
          education: str(parsed.education, fallbackDraft.education),
          experience: str(parsed.experience, fallbackDraft.experience),
          age_cutoff: str(parsed.age_cutoff, fallbackDraft.age_cutoff),
          deadline: validDeadline,
          location: str(parsed.location, fallbackDraft.location),
          logo_url: logoUrl,
          overview: str(parsed.overview, fallbackDraft.overview),
          selection_process: str(parsed.selection_process, fallbackDraft.selection_process),
          cv_tips: str(parsed.cv_tips, fallbackDraft.cv_tips),
          how_to_apply: str(parsed.how_to_apply, fallbackDraft.how_to_apply),
          skills: strArr(parsed.skills, fallbackDraft.skills),
          documents: strArr(parsed.documents, fallbackDraft.documents),
          faqs,
        },
        fetchedChars: fetched.text.length,
        aiUsed: true,
      };
    } catch (err) {
      errs.push(`${model}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { draft: fallbackDraft, fetchedChars: fetched.text.length, aiUsed: false, aiError: errs.join(' | ') };
}
