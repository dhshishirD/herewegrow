import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { renderMarkdown } from '../../shared/blogParse';
import type { PublicPost } from '../../shared/blogSeo';
import { PageHead } from '../components/PageHead';
import { CareerServiceCard } from '../components/CareerServiceCard';
import { LatestJobsBanner } from '../components/LatestJobsBanner';
import { ShareBar } from '../components/ShareBar';
import { EXPERT } from '../content/expert';
import { num, useLang } from '../lib/lang';
import { Link, navigate } from '../lib/router';
import { freeCvCallout } from '../../shared/freeCvPage';
import {
  BLOG_PILLARS,
  CAREER_TRACKS,
  QUICK_TOOLS,
  classifyPostPillar,
  pillarLabel,
  type PillarId,
} from '../lib/blogHub';
import { useBlogReadTracking, trackCtaClick } from '../lib/blogTrack';
import { useCounters } from '../lib/counters';
import { setPageMeta } from '../lib/seo';
import { tracker } from '../lib/track';
import { NotFound } from './Policies';

const BLOG_CRUMB = { href: '/blog', label: { en: 'Blog', bn: 'ব্লগ' } };
interface Boot {
  posts: PublicPost[];
  post?: PublicPost;
  liveSlugs: string[];
}

// Posts come from the database. The Worker puts the first page's data in the page itself
// (#blog-boot) so it shows at once; later pages fetch /api/blog/*.
function bootData(): Boot | null {
  try {
    const el = document.getElementById('blog-boot');
    return el?.textContent ? (JSON.parse(el.textContent) as Boot) : null;
  } catch {
    return null;
  }
}

async function getJson<T>(url: string): Promise<{ status: number; data: T | null }> {
  try {
    const res = await fetch(url);
    return { status: res.status, data: res.ok ? ((await res.json()) as T) : null };
  } catch {
    return { status: 0, data: null };
  }
}

type Load<T> = { state: 'loading' } | { state: 'error' } | { state: 'missing' } | { state: 'ok'; value: T };

function useBlogList(): Load<{ posts: PublicPost[]; liveSlugs: string[] }> {
  const [r, set] = useState<Load<{ posts: PublicPost[]; liveSlugs: string[] }>>(() => {
    const b = bootData();
    return b ? { state: 'ok', value: { posts: b.posts, liveSlugs: b.liveSlugs } } : { state: 'loading' };
  });
  useEffect(() => {
    if (r.state === 'ok') return;
    let live = true;
    void getJson<{ posts: PublicPost[]; liveSlugs: string[] }>('/api/blog/posts').then(({ data }) => {
      if (live) set(data ? { state: 'ok', value: data } : { state: 'error' });
    });
    return () => {
      live = false;
    };
  }, [r.state]);
  return r;
}

function useBlogPost(slug: string): Load<{ post: PublicPost; liveSlugs: string[] }> {
  const [r, set] = useState<Load<{ post: PublicPost; liveSlugs: string[] }>>(() => {
    const b = bootData();
    return b?.post?.slug === slug ? { state: 'ok', value: { post: b.post, liveSlugs: b.liveSlugs } } : { state: 'loading' };
  });
  useEffect(() => {
    if (r.state === 'ok') return;
    let live = true;
    void getJson<{ post: PublicPost; liveSlugs: string[] }>(`/api/blog/posts/${slug}`).then(({ status, data }) => {
      if (live) set(data ? { state: 'ok', value: data } : { state: status === 404 ? 'missing' : 'error' });
    });
    return () => {
      live = false;
    };
  }, [slug, r.state]);
  return r;
}

const dateLabel = (iso: string, lang: 'en' | 'bn') =>
  new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function minutes(p: PublicPost, t: (x: { en: string; bn: string }) => string, lang: 'en' | 'bn') {
  return t({ en: `${p.minutes} min read`, bn: `${num(String(p.minutes), lang)} মিনিটে পড়ুন` });
}

export function BlogPage() {
  const { t, lang } = useLang();
  const title = t({ en: 'Career & CV Blog', bn: 'ব্লগ: সিভি, আবেদন ও চাকরির গাইড' });
  const intro = t({
    en: 'Practical Bangla guides on ATS CVs, verified circulars, applications and interviews—organized by your career stage.',
    bn: 'সিভি, দরখাস্ত, ভেরিফায়েড চাকরি ও ইন্টারভিউয়ের কাজের গাইড—আপনার ক্যারিয়ারের ধাপ অনুযায়ী সাজানো।',
  });
  useEffect(() => setPageMeta(title, intro, '/blog'), [title, intro]);
  const list = useBlogList();
  const posts = useMemo(() => (list.state === 'ok' ? list.value.posts : []), [list]);
  const [pillar, setPillar] = useState<PillarId>('all');
  const [query, setQuery] = useState('');

  const pillarCounts = useMemo(() => {
    const counts: Record<PillarId, number> = { all: posts.length, 'cv-ats': 0, jobs: 0, employers: 0, interview: 0, abroad: 0 };
    for (const p of posts) counts[classifyPostPillar(p)] += 1;
    return counts;
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (pillar !== 'all' && classifyPostPillar(p) !== pillar) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.metaDescription} ${p.slug} ${p.keywords.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, pillar, query]);

  const featured = posts[0];
  const postBySlug = useMemo(() => new Map(posts.map((p) => [p.slug, p])), [posts]);

  return (
    <>
      <PageHead crumbs={[]} title={title} intro={intro} />

      {/* 4-Tile Quick Tools Strip */}
      <section className="border-b border-line bg-mist/60 py-5" aria-label={t({ en: 'Quick Career Tools', bn: 'প্রয়োজনীয় ক্যারিয়ার টুলস' })}>
        <div className="wrap grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 transition hover:border-leaf hover:shadow-sm"
            >
              <div>
                <strong className="block text-sm font-bold text-ink">{t(tool.title)}</strong>
                <span className="text-xs text-muted">{t(tool.sub)}</span>
              </div>
              <span className="text-sm font-bold text-leaf" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap space-y-12 py-10 sm:py-12">
        {list.state === 'loading' && <p className="text-muted">…</p>}
        {list.state === 'error' && <p className="text-muted">{t({ en: 'Posts could not be loaded. Please try again in a minute.', bn: 'পোস্ট লোড হয়নি। এক মিনিট পর আবার চেষ্টা করুন।' })}</p>}
        {list.state === 'ok' && posts.length === 0 && <p className="text-muted">{t({ en: 'The first posts are coming soon.', bn: 'প্রথম পোস্টগুলো শিগগিরই আসছে।' })}</p>}

        {/* Featured Guide */}
        {featured && pillar === 'all' && !query.trim() && (
          <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center">
            {featured.images?.[0]?.src && (
              <Link href={`/blog/${featured.slug}`} className="block bg-mist/40 p-4 sm:p-6">
                <img
                  src={featured.images[0].src}
                  alt={featured.images[0].alt || featured.title}
                  width={1200}
                  height={630}
                  loading="eager"
                  className="aspect-[1200/630] w-full rounded-xl border border-line object-cover"
                />
              </Link>
            )}
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-leaf-soft px-3 py-1 text-leaf-dark">
                  {t({ en: 'Featured Guide', bn: 'সেরা গাইড' })}
                </span>
                <span className="rounded-full bg-mist px-3 py-1 text-ink">
                  {t(pillarLabel(classifyPostPillar(featured)))}
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl leading-snug text-ink sm:text-3xl">
                <Link href={`/blog/${featured.slug}`} className="hover:text-leaf">{featured.title}</Link>
              </h2>
              <p className="mt-3 text-muted">{featured.metaDescription}</p>
              <p className="mt-3 text-sm text-muted">
                <time dateTime={featured.publishDate}>{dateLabel(featured.publishDate, lang)}</time> · {minutes(featured, t, lang)}
              </p>
              <div className="mt-5">
                <Link href={`/blog/${featured.slug}`} className="btn btn-primary">
                  {t({ en: 'Read Featured Guide →', bn: 'বিস্তারিত পড়ুন →' })}
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Search & Niche Pillar Filter */}
        {posts.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-display text-2xl text-ink">
                {t({ en: 'Browse All Guides', bn: 'সব গাইড দেখুন' })}
                <span className="ml-2 text-base font-normal text-muted">({num(String(filtered.length), lang)})</span>
              </h2>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t({ en: 'Search guides: ATS, Canva, PDF, Bank, Skills…', bn: 'গাইড খুঁজুন: ATS, Canva, PDF, ফন্ট, স্কিল…' })}
                aria-label={t({ en: 'Search blog guides', bn: 'ব্লগ গাইড খুঁজুন' })}
                className="w-full rounded-full border border-line bg-white px-4 py-2 text-sm text-ink focus:border-leaf focus:outline-none sm:max-w-xs"
              />
            </div>
            <div role="group" aria-label={t({ en: 'Guide categories', bn: 'গাইড ক্যাটাগরি' })} className="flex flex-wrap gap-2">
              {BLOG_PILLARS.filter((item) => item.id === 'all' || pillarCounts[item.id] > 0).map((item) => {
                const active = pillar === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPillar(item.id)}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                      active
                        ? 'bg-leaf text-white'
                        : 'border border-line bg-white text-ink hover:border-leaf hover:text-leaf'
                    }`}
                  >
                    {t(item.label)} ({num(String(pillarCounts[item.id]), lang)})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Post Grid */}
        {filtered.length > 0 ? (
          <ul className="grid gap-6 md:grid-cols-2">
            {filtered.map((p) => {
              const pId = classifyPostPillar(p);
              return (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col rounded-2xl bg-white p-6 ring-1 ring-line transition hover:ring-2 hover:ring-leaf">
                    {p.images?.[0]?.src && (
                      <img
                        src={p.images[0].src}
                        alt={p.images[0].alt || p.title}
                        width={1200}
                        height={630}
                        loading="lazy"
                        className="mb-4 aspect-[1200/630] w-full rounded-xl border border-line object-cover"
                      />
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-leaf-soft px-2.5 py-0.5 font-bold text-leaf-dark">
                        {t(pillarLabel(pId))}
                      </span>
                      <span className="text-muted">
                        <time dateTime={p.publishDate}>{dateLabel(p.publishDate, lang)}</time> · {minutes(p, t, lang)}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-xl leading-snug text-ink group-hover:text-leaf sm:text-2xl">{p.title}</h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted sm:text-base">{p.metaDescription}</p>
                    <p className="mt-4 font-display text-sm font-semibold text-leaf underline decoration-2 underline-offset-[6px]">
                      {t({ en: 'Read the post →', bn: 'পোস্টটি পড়ুন →' })}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : posts.length > 0 ? (
          <div className="rounded-2xl border border-line bg-white p-8 text-center">
            <p className="font-semibold text-ink">{t({ en: 'No guides match that search.', bn: 'এই সার্চের সাথে কোনো গাইড মেলেনি।' })}</p>
            <button
              type="button"
              onClick={() => { setPillar('all'); setQuery(''); }}
              className="btn btn-quiet mt-4"
            >
              {t({ en: 'Show all guides', bn: 'সব গাইড দেখুন' })}
            </button>
          </div>
        ) : null}

        {/* Guided Career Reading Paths */}
        <section aria-labelledby="career-tracks-title" className="space-y-5">
          <div>
            <h2 id="career-tracks-title" className="font-display text-2xl text-ink sm:text-3xl">
              {t({ en: 'Guided Career Reading Paths', bn: 'ধাপে ধাপে ক্যারিয়ার পাঠ (Reading Paths)' })}
            </h2>
            <p className="mt-1 text-muted">
              {t({
                en: 'Follow a step-by-step track based on your current goal—no guesswork.',
                bn: 'আপনার বর্তমান লক্ষ্য অনুযায়ী ধারাবাহিক গাইডগুলো একের পর এক পড়ুন।',
              })}
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {CAREER_TRACKS.map((track) => (
              <div key={track.id} className="flex flex-col rounded-2xl border border-line bg-white p-6">
                <span className="inline-block self-start rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-gold">
                  {t(track.badge)}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-ink">{t(track.title)}</h3>
                <p className="mt-1.5 text-sm text-muted">{t(track.desc)}</p>
                <ol className="mt-4 flex-1 space-y-2 border-t border-line pt-4 text-sm">
                  {track.steps.map((step, idx) => {
                    const livePost = step.slug ? postBySlug.get(step.slug) : undefined;
                    const href = livePost ? `/blog/${livePost.slug}` : step.href ?? '/blog';
                    const label = livePost ? livePost.title : t(step.fallbackTitle);
                    return (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-leaf-soft text-xs font-bold text-leaf-dark">
                          {idx + 1}
                        </span>
                        <Link href={href} className="font-medium text-ink hover:text-leaf hover:underline">
                          {label}
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </section>

        <CareerServiceCard context="HereWeGrow Career & CV Blog" where="blog_list" />
      </section>
    </>
  );
}

export function BlogPostPage({ slug }: { slug: string }) {
  const { t, lang } = useLang();
  const loaded = useBlogPost(slug);
  const list = useBlogList();
  const post = loaded.state === 'ok' ? loaded.value.post : undefined;
  const html = useMemo(() => (post && loaded.state === 'ok' ? renderMarkdown(post.body ?? '', { liveSlugs: new Set(loaded.value.liveSlugs) }) : ''), [post, loaded]);
  useEffect(() => {
    if (post) setPageMeta(post.metaTitle, post.metaDescription, `/blog/${post.slug}`);
  }, [post]);
  const articleRef = useRef<HTMLElement>(null);
  useBlogReadTracking(post?.slug ?? null, articleRef);
  const counters = useCounters({ keys: [`view:/blog/${slug}`], prefix: 'dl:/blog-assets/' });
  const [localDl, setLocalDl] = useState<Record<string, number>>({});
  const [toc, setToc] = useState<{ id: string; text: string }[]>([]);

  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;
    const headings = Array.from(el.querySelectorAll('h2'));
    const nextToc = headings
      .map((h, idx) => {
        const id = `sec-${idx + 1}`;
        h.id = id;
        h.style.scrollMarginTop = '5.5rem';
        return { id, text: (h.textContent ?? '').trim() };
      })
      .filter((x) => x.text.length > 0);
    setToc(nextToc);

    const links = el.querySelectorAll<HTMLAnchorElement>('a[href^="/blog-assets/"]');
    links.forEach((a) => {
      const href = a.getAttribute('href')?.split('?')[0] ?? '';
      if (!/\.(docx?|pdf|xlsx?|zip)$/i.test(href)) return;
      const n = (counters[`dl:${href}`] ?? 0) + (localDl[href] ?? 0);
      let badge = a.querySelector<HTMLSpanElement>('.dl-count');
      if (n <= 0) {
        if (badge) badge.remove();
        return;
      }
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'dl-count ml-1.5 text-xs font-medium text-muted';
        a.appendChild(badge);
      }
      badge.textContent = `(${num(n, lang)})`;
    });
  }, [html, counters, localDl, lang]);

  if (loaded.state === 'missing') return <NotFound />;
  if (loaded.state === 'loading') return <div className="wrap py-24 text-muted">…</div>;
  if (!post) return <div className="wrap max-w-lg py-24 text-muted">{t({ en: 'This post could not be loaded. Please try again in a minute.', bn: 'পোস্টটি লোড হয়নি। এক মিনিট পর আবার চেষ্টা করুন।' })}</div>;
  const box = freeCvCallout(post.slug);
  const more = (list.state === 'ok' ? list.value.posts : []).filter((x) => x.slug !== post.slug).slice(0, 3);
  const postViews = counters[`view:/blog/${slug}`] ?? 0;

  // The body is plain HTML, so same-site links and interactive blocks (copy boxes, checklists) are handled here.
  const onClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    const copyBtn = target.closest('[data-copy-btn]') as HTMLElement | null;
    if (copyBtn) {
      const box = copyBtn.closest('.viz-copy');
      const pre = box?.querySelector('[data-copy-text]');
      const text = pre?.textContent ?? '';
      if (text && navigator.clipboard) {
        void navigator.clipboard.writeText(text).then(() => {
          const span = copyBtn.querySelector('span');
          if (span) {
            const orig = span.textContent;
            span.textContent = lang === 'bn' ? 'কপি হয়েছে ✓' : 'Copied ✓';
            setTimeout(() => {
              span.textContent = orig;
            }, 1800);
          }
        });
      }
      return;
    }
    const checkLi = target.closest('ul.checklist li') as HTMLElement | null;
    if (checkLi && !target.closest('a')) {
      const checked = checkLi.classList.toggle('checked');
      const mark = checkLi.querySelector('span[aria-hidden]');
      if (mark) mark.textContent = checked ? '☑' : '☐';
      return;
    }
    const a = target.closest('a');
    if (a && articleRef.current) trackCtaClick(post.slug, a, articleRef.current);
    const href = a?.getAttribute('href');
    if (!a || !href?.startsWith('/') || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.hasAttribute('download') || href.startsWith('/blog-assets/') || href.startsWith('/downloads/') || /\.(docx?|pdf|xlsx?|zip|webp|png|jpe?g)$/i.test(href)) {
      const clean = href.split('?')[0];
      if (/\.(docx?|pdf|xlsx?|zip)$/i.test(clean)) {
        tracker.event('blog_file_download', { file: clean, s: post.slug });
        setLocalDl((prev) => ({ ...prev, [clean]: (prev[clean] ?? 0) + 1 }));
      }
      return;
    }
    e.preventDefault();
    navigate(href);
  };

  return (
    <>
      <PageHead
        crumbs={[BLOG_CRUMB]}
        title={post.title}
        intro={
          <p className="flex flex-wrap items-center gap-3 text-base">
            <span className="rounded-full bg-leaf-soft px-3 py-0.5 text-xs font-bold text-leaf-dark">
              {t(pillarLabel(classifyPostPillar(post)))}
            </span>
            <img src={EXPERT.photoSquare} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
            <span>{t(EXPERT.name)}</span>
            <span aria-hidden="true">/</span>
            <time dateTime={post.publishDate}>{dateLabel(post.publishDate, lang)}</time>
            <span aria-hidden="true">/</span>
            <span>{minutes(post, t, lang)}</span>
            {postViews > 0 && (
              <>
                <span aria-hidden="true">/</span>
                <span>{t({ en: `${num(postViews, 'en')} views`, bn: `${num(postViews, 'bn')} বার পড়া হয়েছে` })}</span>
              </>
            )}
          </p>
        }
      />
      {toc.length >= 3 && (
        <nav aria-label={t({ en: 'Table of contents', bn: 'বিষয়সূচি' })} className="wrap max-w-3xl pt-8">
          <div className="rounded-2xl border border-line bg-mist/70 p-5">
            <p className="font-display text-sm font-bold uppercase tracking-wide text-leaf-dark">
              {t({ en: 'In This Guide (Jump to Section)', bn: 'এই গাইডে যা যা থাকছে (সূচিপত্র)' })}
            </p>
            <ol className="mt-2.5 grid gap-1.5 text-sm sm:grid-cols-2">
              {toc.map((item, idx) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="inline-flex items-baseline gap-1.5 text-ink hover:text-leaf hover:underline">
                    <span className="font-bold text-leaf">{idx + 1}.</span>
                    <span>{item.text}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}
      {['bangla-cv-format', 'bank-job-cv-format', 'political-cv-format-bangla', 'ngo-job-cv', 'experience-certificate-format', 'saudi-arabia-uae-gulf-cv-format-bangla', 'bangladesh-bank-erecruitment-cv-id-guide', 'noc-and-release-letter-format-bangla'].includes(post.slug) && (
        <div className="wrap max-w-3xl pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-leaf/30 bg-leaf-soft/60 px-4 py-3.5 text-sm">
            <div>
              <p className="font-display font-bold text-leaf-dark">
                {t({ en: 'Build your CV online in 5 minutes', bn: '৫ মিনিটেই আপনার সিভি তৈরি করুন' })}
              </p>
              <p className="text-xs text-muted">
                {t({ en: 'ATS-ready Bangla & English templates with instant PDF & Word download.', bn: 'মোবাইল থেকেই ATS-ফ্রেন্ডলি বাংলা ও ইংরেজি সিভি বানিয়ে PDF বা Word ডাউনলোড করুন।' })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/builder" className="btn btn-primary min-h-[36px] !px-3.5 !py-1.5 text-xs">
                {t({ en: 'Open CV Builder →', bn: 'ফ্রি সিভি বিল্ডার →' })}
              </Link>
              <Link href="/templates" className="btn btn-quiet min-h-[36px] bg-white !px-3.5 !py-1.5 text-xs">
                {t({ en: 'Browse Templates', bn: 'সব টেমপ্লেট দেখুন' })}
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* eslint-disable-next-line */}
      <article ref={articleRef} lang="bn" className="blog-prose wrap max-w-3xl py-10 text-lg leading-[1.85]" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />

      <div className="wrap max-w-3xl pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-mist/70 px-4 py-3 text-sm">
          <span className="font-semibold text-ink">
            {t({ en: 'Ready to apply this to your CV?', bn: 'এখনই আপনার সিভিতে প্রয়োগ করবেন?' })}
          </span>
          <div className="flex flex-wrap gap-2">
            <Link href="/tools/cv-checker" className="btn btn-quiet min-h-[34px] !px-3.5 !py-1 text-xs">
              {t({ en: 'Free CV Score Check', bn: 'ফ্রি সিভি স্কোর চেক' })}
            </Link>
            <Link href="/builder" className="btn btn-primary min-h-[34px] !px-3.5 !py-1 text-xs">
              {t({ en: 'Build ATS CV Free →', bn: 'ফ্রি ATS সিভি বানান →' })}
            </Link>
          </div>
        </div>
      </div>

      <div className="wrap max-w-3xl pb-8">
        <ShareBar title={post.title} path={`/blog/${post.slug}`} />
      </div>

      <div className="wrap max-w-3xl pb-10">
        <CareerServiceCard context={post.title} where={`blog:${post.slug}`} />
      </div>

      {box && (
        <aside className="wrap max-w-3xl pb-10">
          {/* A plain link: the browser then scrolls to the matching format on the download page. */}
          <a href={box.href} lang="bn" className="block rounded-2xl bg-mist p-6 text-lg font-semibold text-leaf ring-1 ring-line hover:ring-2 hover:ring-leaf">{box.text} →</a>
        </aside>
      )}

      <div className="wrap max-w-3xl">
        <LatestJobsBanner limit={3} compact />
      </div>

      <section className="wrap max-w-3xl pb-8">
        {more.length > 0 && (
          <>
            <h2 className="font-display text-2xl">{t({ en: 'Next Recommended Guides', bn: 'পরবর্তী দরকারি গাইডগুলো পড়ুন' })}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-3">
              {more.map((x) => (
                <li key={x.slug}>
                  <Link href={`/blog/${x.slug}`} className="group flex h-full flex-col rounded-xl border border-line bg-white p-4 transition hover:border-leaf">
                    {x.images?.[0]?.src && (
                      <img
                        src={x.images[0].src}
                        alt={x.images[0].alt || x.title}
                        width={1200}
                        height={630}
                        loading="lazy"
                        className="mb-3 aspect-[1200/630] w-full rounded-lg border border-line object-cover"
                      />
                    )}
                    <span className="text-xs font-semibold text-muted">{minutes(x, t, lang)}</span>
                    <span className="mt-1 font-display text-base font-bold leading-snug text-ink group-hover:text-leaf">{x.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
