// GET /api/free-download?id=<template id>&from=<page path>
// No payment, login or form. The id must be on the shared free list; the storage key is built here, never taken
// from the request. Only the free/ copy is read, so a paid file can never be served by this route.

import { freeFileKey, isFreeTemplate } from '../shared/freeTemplates';
import { deviceOf, isBot, recordEvent } from './analytics';
import { createIpLimiter } from './analyticsHandlers';
import { page } from './downloads';
import type { Env } from './paymently';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/**
 * 30 downloads a minute from one address: far above what a person needs, and roomy enough for mobile networks
 * where many people share one address. Best effort, per Worker isolate (see createIpLimiter).
 */
export const freeLimiter = createIpLimiter(30, 60_000, 10_000);

export async function handleFreeDownload(request: Request, env: Env): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const id = q.get('id') ?? '';
  const unavailable = page(404, 'This file is not available right now. Message us on WhatsApp and we will send it.');
  if (!isFreeTemplate(id) || !env.FILES) return unavailable;

  const ip = request.headers.get('CF-Connecting-IP');
  if (ip && !freeLimiter.allow(ip)) return page(429, 'Too many downloads in a short time. Please wait a minute and try again.');

  const obj = await env.FILES.get(freeFileKey(id));
  if (!obj) {
    console.error('free download file missing in bucket', freeFileKey(id));
    return unavailable;
  }

  await countDownload(request, env, id, q.get('from') ?? '');

  return new Response(obj.body, {
    headers: {
      'Content-Type': DOCX,
      'Content-Length': String(obj.size),
      'Content-Disposition': `attachment; filename="HereWeGrow-${id}.docx"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

/** One free_template_download event for the admin statistics. Never a purchase, and never blocks the file. */
async function countDownload(request: Request, env: Env, id: string, from: string): Promise<void> {
  const ua = request.headers.get('User-Agent');
  if (!env.DB || isBot(ua)) return;
  const source = /^\/[a-z0-9/-]{0,120}$/.test(from) ? from : '';
  try {
    await recordEvent(
      env.DB,
      { vid: null, sid: '', type: 'event', name: 'free_template_download', path: source, ref: null, utmSource: null, utmMedium: null, utmCampaign: null, meta: JSON.stringify({ id, from: source }) },
      { ts: Date.now(), country: (request as Request & { cf?: { country?: string } }).cf?.country ?? null, device: deviceOf(ua), userId: null },
    );
  } catch (e) {
    console.error('free download not counted', e);
  }
}
