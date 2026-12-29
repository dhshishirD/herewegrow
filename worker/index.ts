// Cloudflare Worker for herewegrow.pro.
// /api/* is handled here; every other path is served from the built site in ./dist.

import { isAppShellPath } from '../shared/appPaths';
import { handleCheckout, handleClaim, handleVerify } from '../server/handlers';
import { handleAdmin } from '../server/admin';
import { handleAdminBlog } from '../server/blogAdmin';
import { blogSitemap, handleBlogApi, serveBlog } from '../server/blogPublic';
import { careersSitemap, serveCareerPage } from '../server/careers';
import { serveCareersIndex } from '../server/careerIndex';
import { handlePromo } from '../server/promoHandlers';
import { handleAuth } from '../server/authHandlers';
import { handleContact } from '../server/contact';
import { handleLatestJobsApi, jobsSitemap, serveCircularPage, serveJobsIndex } from '../server/circulars';
import { handleCircularsAdmin } from '../server/circularsAdmin';
import { handleJobAlertSubscribe, handleJobAlertUnsubscribe } from '../server/jobAlerts';
import { handleSalaryReport } from '../server/salaryReports';
import { handleTrack } from '../server/analyticsHandlers';
import { handlePublicCounters } from '../server/counters';
import { handleAccount } from '../server/account';
import { handleCvs } from '../server/cvs';
import { handlePartner } from '../server/partner';
import { handleDownload } from '../server/downloads';
import { sendReminders } from '../server/entitlements';
import { rollupOld } from '../server/retention';
import { weeklyBackup } from '../server/backup';
import { withSecurityHeaders } from '../server/securityHeaders';
import { withBuilderRobots } from '../server/builderRobots';
import { bulkSmsBd } from '../server/sms';
import { json, type Env } from '../server/paymently';
import { handleTemplateOverrides } from '../server/templatePublic';
import { redirectForPath } from '../shared/templateTiers';

interface WorkerEnv extends Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

async function handle(request: Request, env: WorkerEnv): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/admin/circulars' || pathname.startsWith('/api/admin/circulars/')) return handleCircularsAdmin(request, env, pathname);
      if (pathname === '/api/admin/blog' || pathname.startsWith('/api/admin/blog/')) return handleAdminBlog(request, env, pathname);
      if (pathname.startsWith('/api/admin/')) return handleAdmin(request, env, pathname);
      if (pathname === '/api/template-overrides' && request.method === 'GET') return handleTemplateOverrides(env);
      if (pathname === '/api/counters' && request.method === 'GET') return handlePublicCounters(request, env);
      if (pathname.startsWith('/api/blog/')) return handleBlogApi(request, env, pathname);
      if (pathname.startsWith('/api/promo/')) return handlePromo(request, env, pathname);
      if (pathname.startsWith('/api/auth/')) return handleAuth(request, env, pathname);
      if (pathname === '/api/cvs' || pathname.startsWith('/api/cvs/')) return handleCvs(request, env, pathname);
      if (pathname.startsWith('/api/account/')) return handleAccount(request, env, pathname);
      if (pathname.startsWith('/api/partner/')) return handlePartner(request, env, pathname);
      if (pathname === '/api/jobs/latest' && request.method === 'GET') return handleLatestJobsApi(env, request);
      if (pathname === '/api/download' && request.method === 'GET') return handleDownload(request, env);
      if (pathname === '/api/job-alerts/unsubscribe' && request.method === 'GET') return handleJobAlertUnsubscribe(request, env);
      if (pathname === '/api/t' && request.method === 'POST') return handleTrack(request, env);
      if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
      if (pathname === '/api/contact') return handleContact(request, env);
      if (pathname === '/api/job-alerts/subscribe') return handleJobAlertSubscribe(request, env);
      if (pathname === '/api/salary-report') return handleSalaryReport(request, env);
      if (pathname === '/api/checkout') return handleCheckout(request, env);
      if (pathname === '/api/claim') return handleClaim(request, env);
      if (pathname === '/api/verify') return handleVerify(request, env);
      return json({ ok: false, error: 'not_found' }, 404);
    }

    // The starting-posts and role-pack files are for the admin API only; the public gets a 404.
    if (pathname === '/admin-blog-seed.json' || pathname === '/admin-careers-seed.json') return new Response('Not found', { status: 404 });

    // Legacy off-topic SMM pages: return 410 Gone so search engines de-index them quickly.
    if (
      pathname === '/services/tiktok-viral' ||
      pathname === '/services/smm-panel' ||
      pathname === '/services/instagram-growth' ||
      pathname === '/services/twitter-followers' ||
      pathname === '/services/twitter-growth'
    ) {
      return new Response('Gone', { status: 410 });
    }

    const LEGACY_REDIRECTS: Record<string, string> = {
      '/cv-checker': '/tools/cv-checker',
      '/cv-keyword-match': '/tools/job-match',
      '/tools/cv-photo-resizer': '/tools/photo-signature-resizer',
      '/marriage-biodata': '/biodata',
      '/muslim-marriage-biodata': '/blog/muslim-marriage-biodata',
      '/marriage-biodata-format': '/templates/category/marriage-biodata',
      '/abroad-cv': '/europass-cv',
    };

    // Career Hub: saved role pages and their sitemap; anything else under /careers/ falls through to the app.
    if (request.method === 'GET' || request.method === 'HEAD') {
      const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
      const legacyTarget = LEGACY_REDIRECTS[normalizedPath];
      if (legacyTarget) return Response.redirect(new URL(legacyTarget, request.url).toString(), 301);
      // A retired template page moves for good: 301 to its category (or the template list). The Word file and old orders are untouched.
      const moved = redirectForPath(pathname);
      if (moved) return Response.redirect(new URL(moved, request.url).toString(), 301);
      if (pathname === '/sitemap-careers.xml') return careersSitemap(env);
      if (pathname === '/sitemap-blog.xml') return blogSitemap(env);
      if (pathname === '/sitemap-jobs.xml') return jobsSitemap(env);
      if (pathname === '/jobs' || pathname === '/jobs/') return serveJobsIndex(env, request);
      if (pathname.startsWith('/jobs/')) {
        const jobPage = await serveCircularPage(env, pathname, request);
        if (jobPage) return jobPage;
      }
      if (pathname === '/blog' || pathname.startsWith('/blog/')) return serveBlog(request, env, pathname);
      if (pathname === '/careers' || pathname === '/careers/') return serveCareersIndex(env);
      const page = await serveCareerPage(env, pathname);
      if (page) return page;
    }

    // Partner links and workspace: /partner serves its prerendered SEO page, while /partner/* and /p/* serve the app shell.
    if ((request.method === 'GET' || request.method === 'HEAD') && isAppShellPath(pathname)) {
      const target = pathname === '/partner' || pathname === '/partner/' ? '/partner/' : '/';
      return env.ASSETS.fetch(new Request(new URL(target, request.url).toString(), { method: request.method, headers: request.headers }));
    }

    return env.ASSETS.fetch(request);
}

/** One public address: www. and plain http:// go to https://herewegrow.pro with a 301 (GET and HEAD only, so a POST is never turned into a GET). */
export function canonicalHostRedirect(request: Request): Response | null {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const u = new URL(request.url);
  const wrongHost = u.hostname === 'www.herewegrow.pro';
  const insecure = u.hostname === 'herewegrow.pro' && u.protocol === 'http:';
  if (!wrongHost && !insecure) return null;
  return Response.redirect(`https://herewegrow.pro${u.pathname}${u.search}`, 301);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const moved = canonicalHostRedirect(request);
    if (moved) return moved;
    return withSecurityHeaders(withBuilderRobots(request, await handle(request, env)));
  },

  /** Daily Cron Trigger (wrangler.toml): Pro renewal reminders by SMS, and the 90-day analytics rollup. Independent: one failing does not stop the other. */
  async scheduled(_event: unknown, env: WorkerEnv, ctx: { waitUntil(p: Promise<unknown>): void }): Promise<void> {
    if (!env.DB) return;
    ctx.waitUntil(
      sendReminders(env.DB, bulkSmsBd(env))
        .then((r) => console.log('pro reminders', r))
        .catch((e) => console.error('pro reminders failed', e)),
    );
    ctx.waitUntil(
      rollupOld(env.DB)
        .then((r) => console.log('analytics rollup', r))
        .catch((e) => console.error('analytics rollup failed', e)),
    );
    ctx.waitUntil(
      weeklyBackup(env.DB, env.FILES)
        .then((r) => console.log('d1 backup', r))
        .catch((e) => console.error('d1 backup failed', e)),
    );
  },
};
