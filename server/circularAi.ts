// Automated official circular fetcher + Workers AI extractor & long-form bilingual SEO writer.
// Never invents deadlines, salaries, or vacancies: missing facts default to "Not stated in circular" / "".

import { resolveEmployerLogo } from '../shared/circularPage';
import { isGenericOrNonJobLead, JOB_HINT_RE, NON_JOB_RE } from '../shared/radarCore.mjs';

export { isGenericOrNonJobLead };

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

export interface StructuredLeadFacts {
  text: string;
  employer?: string;
  title_en?: string;
  title_bn?: string;
  vacancies?: string;
  salary_text?: string;
  education?: string;
  experience?: string;
  age_cutoff?: string;
  deadline?: string;
  location?: string;
  apply_url?: string;
}

export async function fetchStructuredLeadFacts(
  input: CircularDraftInput,
  fetchFn: typeof fetch = fetch,
): Promise<StructuredLeadFacts | null> {
  try {
    const parsed = new URL(input.link_url);
    if (/(?:^|\.)alljobs\.teletalk\.com\.bd$/i.test(parsed.hostname)) {
      const jobId = parsed.searchParams.get('jobId') || '';
      if (!/^\d+$/.test(jobId)) return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetchFn(`https://alljobs.teletalk.com.bd/api/v1/govt-jobs/public-details?id=${jobId}`, {
          signal: ctrl.signal,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return null;
        const json = (await res.json()) as { details?: Record<string, unknown> };
        const d = json?.details;
        if (!d || typeof d !== 'object') return null;
        const org = (d.job_utilities_govtorganization as Record<string, unknown> | undefined) ?? {};
        const deadlineRaw = typeof d.deadline_date === 'string' ? d.deadline_date.slice(0, 10) : '';
        const deadline = /^\d{4}-\d{2}-\d{2}$/.test(deadlineRaw) ? deadlineRaw : '';
        const vac = typeof d.vacancy === 'string' || typeof d.vacancy === 'number' ? String(d.vacancy).trim() : '';
        const minAge = typeof d.min_age === 'number' ? d.min_age : null;
        const maxAge = typeof d.max_age === 'number' ? d.max_age : null;
        const ageCutoff = minAge && maxAge ? `${minAge}–${maxAge} years` : '';
        const orgName = typeof org.name === 'string' && org.name.trim() ? org.name.trim() : input.source_name;
        const titleEn = typeof d.job_title === 'string' ? d.job_title.trim() : '';
        const titleBn = typeof d.job_title_bn === 'string' ? d.job_title_bn.trim() : '';
        const applySite = typeof d.application_site === 'string' ? d.application_site.trim() : '';
        const adNo = typeof d.advertisement_no === 'string' ? d.advertisement_no.trim() : '';
        const lines = [
          `Organization: ${orgName}`,
          titleEn ? `Post: ${titleEn}` : '',
          titleBn ? `Bangla Post: ${titleBn}` : '',
          vac ? `Vacancies: ${vac}` : '',
          ageCutoff ? `Age Limit: ${ageCutoff}` : '',
          deadline ? `Application Deadline: ${deadline}` : '',
          adNo ? `Circular Ref: ${adNo}` : '',
          applySite ? `Official Apply Portal: ${applySite}` : '',
        ].filter(Boolean);
        return {
          text: lines.join('\n'),
          employer: orgName,
          title_en: titleEn || undefined,
          title_bn: titleBn || undefined,
          vacancies: vac ? `${vac} post(s)` : undefined,
          age_cutoff: ageCutoff || undefined,
          deadline: deadline || undefined,
          location: 'Bangladesh',
          apply_url: /^https?:\/\//i.test(applySite) ? applySite : undefined,
        };
      } finally {
        clearTimeout(timer);
      }
    }

    if (/(?:^|\.)bdjobs\.com$/i.test(parsed.hostname)) {
      const m = /\/details\/(\d+)/i.exec(parsed.pathname);
      const jobId = m?.[1] || '';
      if (!jobId) return null;
      const searchTitle = input.link_title.split(' — ')[0].trim().slice(0, 80);
      if (!searchTitle) return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetchFn(
          `https://api.bdjobs.com/Jobs/api/JobSearch/GetJobSearch?isPro=0&Keyword=${encodeURIComponent(searchTitle)}&pg=1`,
          { signal: ctrl.signal, headers: { Accept: 'application/json' } },
        );
        if (!res.ok) return null;
        const json = (await res.json()) as { data?: Record<string, unknown>[] };
        const item = Array.isArray(json?.data) ? json.data.find((x) => String(x?.Jobid ?? '') === jobId) : undefined;
        if (!item) return null;
        const deadlineRaw = typeof item.deadlineDB === 'string' ? item.deadlineDB.slice(0, 10) : '';
        const deadline = /^\d{4}-\d{2}-\d{2}$/.test(deadlineRaw) ? deadlineRaw : '';
        const rawSalary = typeof item.Salary === 'string' ? item.Salary.trim() : '';
        const salary = rawSalary && rawSalary !== '--' && !/^negotiable$/i.test(rawSalary) ? rawSalary : '';
        const vacNum = typeof item.Vacancies === 'number' ? item.Vacancies : Number(item.Vacancies);
        const vacancies = Number.isFinite(vacNum) && vacNum > 0 ? String(vacNum) : '';
        const employer = typeof item.companyName === 'string' ? item.companyName.trim() : '';
        const titleEn = typeof item.jobTitle === 'string' ? item.jobTitle.trim() : '';
        const experience = typeof item.experience === 'string' ? item.experience.trim() : '';
        const location = typeof item.location === 'string' ? item.location.trim() : '';
        const desc = htmlToPlainText(
          `${typeof item.eduRec === 'string' ? item.eduRec : ''}\n${typeof item.jobDescription === 'string' ? item.jobDescription : ''}`,
        );
        const lines = [
          employer ? `Employer: ${employer}` : '',
          titleEn ? `Job Title: ${titleEn}` : '',
          deadline ? `Application Deadline: ${deadline}` : '',
          salary ? `Salary: ${salary}` : '',
          vacancies ? `Vacancies: ${vacancies}` : '',
          experience ? `Experience: ${experience}` : '',
          location ? `Location: ${location}` : '',
          desc ? `Details:\n${desc}` : '',
        ].filter(Boolean);
        const rawEdu = typeof item.eduRec === 'string' ? htmlToPlainText(item.eduRec).slice(0, 260) : '';
        return {
          text: lines.join('\n').slice(0, 12000),
          employer: employer || undefined,
          title_en: titleEn || undefined,
          vacancies: vacancies || undefined,
          salary_text: salary || undefined,
          education: rawEdu || undefined,
          experience: experience || undefined,
          deadline: deadline || undefined,
          location: location || undefined,
        };
      } finally {
        clearTimeout(timer);
      }
    }

    if (/(?:^|\.)careers\.brac\.net$/i.test(parsed.hostname)) {
      const m = /\/jobs\/(\d+)/i.exec(parsed.pathname);
      const jobId = m?.[1] || '';
      if (!jobId) return null;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetchFn(`https://er-api.brac.net/api/v1/job/public/job-posts/${jobId}`, {
          signal: ctrl.signal,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return null;
        const d = (await res.json()) as Record<string, unknown>;
        const titleEn = typeof d.job_title === 'string' ? d.job_title.trim() : '';
        const dlRaw = typeof d.application_deadline === 'string' ? d.application_deadline.slice(0, 10) : '';
        const deadline = /^\d{4}-\d{2}-\d{2}$/.test(dlRaw) ? dlRaw : '';
        const education = typeof d.education_details === 'string' ? htmlToPlainText(d.education_details).slice(0, 280) : '';
        const experience = typeof d.experience_details === 'string' ? htmlToPlainText(d.experience_details).slice(0, 200) : '';
        const salaryRaw = typeof d.salary_range === 'string' ? htmlToPlainText(d.salary_range).trim() : '';
        const salaryText = salaryRaw && !/negotiable|as per brac|not stated/i.test(salaryRaw) ? salaryRaw : '';
        const rawLoc = typeof d.job_location_details === 'string' ? htmlToPlainText(d.job_location_details).trim() : '';
        const locRaw = /^head\s+office\b/i.test(rawLoc) ? 'Dhaka' : rawLoc;
        const purpose = typeof d.job_purpose === 'string' ? htmlToPlainText(d.job_purpose) : '';
        const resp = typeof d.key_responsibilities === 'string' ? htmlToPlainText(d.key_responsibilities) : '';
        const benefits = typeof d.other_benefits === 'string' ? htmlToPlainText(d.other_benefits) : '';
        const lines = [
          'Employer: BRAC',
          titleEn ? `Job Title: ${titleEn}` : '',
          deadline ? `Application Deadline: ${deadline}` : '',
          locRaw ? `Location: ${locRaw}` : '',
          salaryRaw ? `Salary: ${salaryRaw}` : '',
          education ? `Education: ${education}` : '',
          experience ? `Experience: ${experience}` : '',
          purpose ? `Purpose:\n${purpose}` : '',
          resp ? `Key Responsibilities:\n${resp}` : '',
          benefits ? `Benefits:\n${benefits}` : '',
        ].filter(Boolean);
        return {
          text: lines.join('\n').slice(0, 12000),
          employer: 'BRAC',
          title_en: titleEn || undefined,
          deadline: deadline || undefined,
          salary_text: salaryText || undefined,
          education: education || undefined,
          experience: experience || undefined,
          location: locRaw || 'Bangladesh',
        };
      } finally {
        clearTimeout(timer);
      }
    }
  } catch {
    // ignore malformed URL or network error
  }
  return null;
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

const ANONYMOUS_EMPLOYER_RE =
  /^(?:a\s+(?:well[\s-]?)?reputed\b|a\s+leading\b|confidential\b|bdjobs\s*[—-]|teletalk\s+alljobs\s+portal$)/i;
const FOREIGN_DRAFT_RE =
  /\b(kenya|nairobi|nigeria|ethiopia|addis ababa|uganda|tanzania|india|new delhi|pakistan|nepal|sri lanka|philippines|indonesia|sudan|yemen|aden|somalia|afghanistan|ukraine|kyiv|geneva|switzerland|new york|rome|vienna|tokyo|japan|lao(?:\s+people's|\s+nationals)?|vientiane|viet\s*nam|vietnamese\s+nationals|ha noi|hanoi|port moresby|pap\.?\s*new\s*guinea|tunis|tunisia|brussels|belgium|phnom penh|cambodia|n'?djamena|chad|guinea-bissau|conakry|bangkok|thailand|dubai|abu dhabi|uae|myanmar|yangon|iraq|baghdad|syria|gaza|palestine|brazil|colombia|peru|bolivia|ecuador|venezuela|honduras|haiti|guatemala|mexico|panama|morocco|egypt|jordan|lebanon|turkey|turkiye|madagascar|mali|niger|burkina faso|malawi|zambia|zimbabwe|mozambique|angola|congo|drc|cameroon|senegal|ghana|liberia|sierra leone|rwanda|burundi|south sudan|latin[- ]america)\b/i;
const BD_DRAFT_RE =
  /\b(bangladesh|dhaka|chattogram|chittagong|sylhet|rajshahi|khulna|barishal|barisal|rangpur|mymensingh|cox'?s?\s*bazaa?r)\b/i;

/** Strips scraped street addresses, work-mode tags, salary text, and CTA words like "Apply" from job titles. */
export function sanitizeJobTitle(raw: string): string {
  return raw
    .replace(/\s+(?:Arogga\s+(?:Limited|Lab)\b.*|6th\s+floor.*Mirpur.*)$/i, '')
    .replace(/\s+(?:Marketing|Telesales|Technology|Arogga\s+Lab)\s+(?:Full[\s-]?Time|Part[\s-]?Time|Contract(?:ual)?|Contactual)\b.*$/i, '')
    .replace(/\s+(?:Onsite|Hybrid|Remote)\s*\/\s*(?:Full[\s-]?Time|Part[\s-]?Time).*$/i, '')
    .replace(/,?\s*(?:Dhaka|Bangladesh)(?:,\s*Bangladesh)?\s+(?:Full[\s-]?Time|Part[\s-]?Time|Contract(?:ual)?)$/i, '')
    .replace(/\s+\d[\d,]*\s*-\s*\d[\d,]*\s*BDT\/Month.*$/i, '')
    .replace(/\s+Apply$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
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
  const structured = manualText ? null : await fetchStructuredLeadFacts(input);
  const fetched = manualText
    ? { text: manualText, fetched: true }
    : structured?.text
      ? { text: structured.text, fetched: true }
      : await fetchCircularText(input.link_url);
  const titleEmployerMatch = /^.+?\s+[—–-]\s+(.+)$/.exec(input.link_title);
  const rawEmployer =
    structured?.employer ||
    (/^teletalk\s+alljobs\s+portal$/i.test(input.source_name.trim()) && titleEmployerMatch
      ? titleEmployerMatch[1].trim()
      : input.source_name);
  const effectiveEmployer = rawEmployer;
  const cleanTitleEn = sanitizeJobTitle(structured?.title_en || input.link_title) || (structured?.title_en || input.link_title);
  const logoUrl = resolveEmployerLogo('', input.link_url, effectiveEmployer);

  if (
    ANONYMOUS_EMPLOYER_RE.test(effectiveEmployer.trim()) ||
    (FOREIGN_DRAFT_RE.test(`${cleanTitleEn} ${structured?.location ?? ''}`) && !BD_DRAFT_RE.test(`${cleanTitleEn} ${structured?.location ?? ''}`))
  ) {
    return {
      draft: {
        is_job_circular: false,
        employer: effectiveEmployer,
        title_en: cleanTitleEn,
        title_bn: cleanTitleEn,
        vacancies: '',
        salary_text: '',
        education: '',
        experience: '',
        age_cutoff: '',
        deadline: '',
        location: structured?.location || 'Bangladesh',
        logo_url: '',
        overview: '',
        selection_process: '',
        cv_tips: '',
        how_to_apply: '',
        skills: [],
        documents: [],
        faqs: [],
      },
      fetchedChars: fetched.text.length,
      aiUsed: false,
    };
  }

  const fallbackDraft: CircularDraftResult = {
    is_job_circular: true,
    employer: effectiveEmployer,
    title_en: cleanTitleEn,
    title_bn: structured?.title_bn || `${effectiveEmployer} নিয়োগ বিজ্ঞপ্তি — ${cleanTitleEn}`,
    vacancies: structured?.vacancies || 'Not stated in circular',
    salary_text: structured?.salary_text || 'Not stated in circular',
    education: structured?.education || 'See official circular',
    experience: structured?.experience || 'See official circular',
    age_cutoff: structured?.age_cutoff || 'Not stated in circular',
    deadline: structured?.deadline || '',
    location: structured?.location || 'Bangladesh',
    logo_url: logoUrl,
    overview: `${effectiveEmployer} (${input.sector}) সম্প্রতি "${structured?.title_en || input.link_title}" সংক্রান্ত বিজ্ঞপ্তি প্রকাশ করেছে। আগ্রহী ও যোগ্য প্রার্থীদের অফিসিয়াল ওয়েবসাইট থেকে মূল বিজ্ঞপ্তি যাচাই করে নির্ধারিত সময়ের মধ্যে আবেদন করার পরামর্শ দেওয়া হচ্ছে।`,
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
      const validDeadline = /^\d{4}-\d{2}-\d{2}$/.test(rawDeadline) ? rawDeadline : (fallbackDraft.deadline || '');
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

      const outEmployer = str(parsed.employer, fallbackDraft.employer);
      const outTitleEn = sanitizeJobTitle(str(parsed.title_en, fallbackDraft.title_en)) || fallbackDraft.title_en;
      const outLocation = str(parsed.location, fallbackDraft.location);
      const isForeignOrAnon =
        ANONYMOUS_EMPLOYER_RE.test(outEmployer) ||
        (FOREIGN_DRAFT_RE.test(`${outTitleEn} ${outLocation}`) && !BD_DRAFT_RE.test(`${outTitleEn} ${outLocation}`));

      return {
        draft: {
          is_job_circular: parsed.is_job_circular !== false && !isForeignOrAnon,
          employer: outEmployer,
          title_en: outTitleEn,
          title_bn: str(parsed.title_bn, fallbackDraft.title_bn),
          vacancies: str(parsed.vacancies, fallbackDraft.vacancies),
          salary_text: str(parsed.salary_text, fallbackDraft.salary_text),
          education: str(parsed.education, fallbackDraft.education),
          experience: str(parsed.experience, fallbackDraft.experience),
          age_cutoff: str(parsed.age_cutoff, fallbackDraft.age_cutoff),
          deadline: validDeadline,
          location: outLocation,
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
