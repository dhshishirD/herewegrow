export interface RawRadarLead {
  link_url: string;
  link_title: string;
}

export interface RadarSourceInput {
  sector: string;
  name: string;
  url: string;
  freq?: string;
}

export type LeadIgnoreFn = (title: string, url?: string) => boolean;

export const JOB_HINT: RegExp;
export const NON_JOB_RE: RegExp;
export const JOB_HINT_RE: RegExp;

export function isGenericOrNonJobLead(title: string, url?: string): boolean;
export function decodeEntities(s: string): string;
export function extractTableRowNotices(
  cleanHtml: string,
  baseUrl: string,
  isIgnored?: LeadIgnoreFn,
  seen?: Set<string>,
  maxLeads?: number,
): RawRadarLead[];
export function extractCandidateLinks(
  html: string,
  baseUrl: string,
  isIgnored?: LeadIgnoreFn,
  maxLeads?: number,
): RawRadarLead[];
export function detectSoftBlock(html: string, extractedCount: number): string | undefined;
export function scanSourceLeads(
  src: RadarSourceInput,
  fetchFn?: typeof fetch,
  isIgnored?: LeadIgnoreFn,
): Promise<{ httpStatus: number | 'ERR'; error?: string; leads: RawRadarLead[] }>;
