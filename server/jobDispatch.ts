// Automated subscriber alert dispatch for newly published job circulars.
// Uses BulkSMSBD (when SMS_API_KEY is configured) and Resend (when RESEND_API_KEY is configured),
// plus generates 1-click WhatsApp share links for subscribers with BD phone numbers.

import type { D1Like } from './cf';
import { bulkSmsBd, type SmsEnv } from './sms';

export interface DispatchEnv extends SmsEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
}

export interface CircularAlertTarget {
  slug: string;
  employer: string;
  title_bn: string;
  title_en: string;
  sector: string;
  deadline: string;
}

export interface DispatchResult {
  count: number;
  jobUrl: string;
  emails: string[];
  smsConfigured: boolean;
  emailConfigured: boolean;
  smsSent: number;
  smsFailed: number;
  emailSent: number;
  emailFailed: number;
  whatsappLinks: { phone: string; url: string }[];
}

function normalizeBdWaPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) return digits;
  if (digits.startsWith('01') && digits.length === 11) return `88${digits}`;
  if (digits.startsWith('1') && digits.length === 10) return `880${digits}`;
  return digits;
}

function normalizeBdLocalPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('8801') && digits.length === 13) return digits.slice(2);
  if (digits.startsWith('01') && digits.length === 11) return digits;
  if (digits.startsWith('1') && digits.length === 10) return `0${digits}`;
  return digits;
}

export async function dispatchCircularAlerts(
  db: D1Like,
  env: DispatchEnv,
  circular: CircularAlertTarget,
  opts: { sendSms?: boolean; sendEmail?: boolean } = { sendSms: true, sendEmail: true },
  fetchFn: typeof fetch = fetch,
): Promise<DispatchResult> {
  const subs =
    (
      await db
        .prepare(
          `SELECT email, phone, sector, unsubscribe_token FROM job_subscribers WHERE status = 'active' AND (sector = ? OR sector = 'all') LIMIT 100`,
        )
        .bind(circular.sector)
        .all<{ email: string; phone: string | null; sector: string; unsubscribe_token: string }>()
    ).results ?? [];

  const jobUrl = `https://herewegrow.pro/jobs/${circular.slug}`;
  const deadlineText = circular.deadline ? `Deadline: ${circular.deadline}` : 'Ongoing';
  const smsBody = `HereWeGrow Job Alert: ${circular.title_en} at ${circular.employer} (${deadlineText}). Apply & CV guide: ${jobUrl}`;
  const waText = `নতুন চাকরির বিজ্ঞপ্তি (HereWeGrow):\n*${circular.title_bn}*\nপ্রতিষ্ঠান: ${circular.employer}\n${circular.deadline ? `শেষ তারিখ: ${circular.deadline}` : 'চলমান নিয়োগ'}\nবিস্তারিত ও আবেদন: ${jobUrl}`;

  const smsConfigured = Boolean(env.SMS_API_KEY && env.SMS_SENDER_ID);
  const emailConfigured = Boolean(env.RESEND_API_KEY);
  const smsProvider = smsConfigured ? bulkSmsBd(env, fetchFn) : null;

  let smsSent = 0;
  let smsFailed = 0;
  let emailSent = 0;
  let emailFailed = 0;
  const whatsappLinks: { phone: string; url: string }[] = [];

  for (const s of subs) {
    if (s.phone) {
      const waPhone = normalizeBdWaPhone(s.phone);
      if (waPhone) {
        whatsappLinks.push({
          phone: s.phone,
          url: `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`,
        });
      }
      if (opts.sendSms && smsProvider) {
        const ok = await smsProvider.send(normalizeBdLocalPhone(s.phone), smsBody);
        if (ok) smsSent++;
        else smsFailed++;
      }
    }

    if (opts.sendEmail && env.RESEND_API_KEY) {
      const unsubUrl = `https://herewegrow.pro/api/job-alerts/unsubscribe?token=${encodeURIComponent(s.unsubscribe_token)}`;
      try {
        const res = await fetchFn('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: env.RESEND_FROM || 'HereWeGrow Jobs <alerts@herewegrow.pro>',
            to: [s.email],
            subject: `${circular.employer}: ${circular.title_en} (${deadlineText})`,
            html: `<p><strong>${circular.title_bn}</strong> — ${circular.employer}</p><p>${deadlineText}</p><p><a href="${jobUrl}">অফিসিয়াল সার্কুলার ও আবেদন গাইড দেখুন →</a></p><hr/><p style="font-size:12px;color:#64748b">You received this because you subscribed to HereWeGrow Job Alerts. <a href="${unsubUrl}">Unsubscribe</a></p>`,
          }),
        });
        if (res.ok) emailSent++;
        else emailFailed++;
      } catch {
        emailFailed++;
      }
    }
  }

  return {
    count: subs.length,
    jobUrl,
    emails: subs.map((s) => s.email),
    smsConfigured,
    emailConfigured,
    smsSent,
    smsFailed,
    emailSent,
    emailFailed,
    whatsappLinks,
  };
}
