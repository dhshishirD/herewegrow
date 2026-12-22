// The public blog pages as ready-made HTML (for search engines and link previews) and the blog sitemap.
// Pure functions: the Worker passes in the posts that are live right now.

import type { Post } from './blogParse';
import { extractBlogImages, renderMarkdown } from './blogParse';
import { freeCvCallout } from './freeCvPage';
import { SITE, esc, type HeadPage } from './pageHtml';
import { routeSeo } from './seo';

/** What a visitor may see of a post. */
export interface PublicPost {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** Bangladesh date it went live. */
  publishDate: string;
  /** ISO time it went live (for structured data). */
  publishedAt: string;
  modifiedAt: string;
  minutes: number;
  keywords: string[];
  /** Images embedded in the post body (for structured data and image sitemap). */
  images?: { src: string; alt: string }[];
  /** Markdown body; only in the single-post response. */
  body?: string;
}

interface PostLike extends Pick<Post, 'slug' | 'title' | 'metaTitle' | 'metaDescription' | 'publishDate' | 'minutes' | 'primaryKeyword' | 'secondaryKeywords' | 'body'> {
  publishAt: number | null;
  updatedAt: number;
}

const fullImageUrl = (src: string) => (src.startsWith('http') ? src : `${SITE}${src}`);

export function toPublic(p: PostLike, withBody: boolean): PublicPost {
  const images = extractBlogImages(p.body ?? '');
  const out: PublicPost = {
    slug: p.slug,
    title: p.title,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    publishDate: p.publishDate,
    publishedAt: new Date(p.publishAt ?? 0).toISOString(),
    modifiedAt: new Date(p.updatedAt).toISOString(),
    minutes: p.minutes,
    keywords: [p.primaryKeyword, ...p.secondaryKeywords].filter(Boolean),
  };
  if (images.length) out.images = images;
  if (withBody) out.body = p.body;
  return out;
}

const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

/** Extracts Q&A pairs from a markdown FAQ section (`## ...FAQ...` / `## প্রশ্নোত্তর...`) for FAQPage JSON-LD. */
export function extractFaqFromMarkdown(body: string): { q: string; a: string }[] {
  const m = /(?:^|\n)##\s+[^\n]*(?:FAQ|প্রশ্নোত্তর)[^\n]*\n([\s\S]*?)(?=\n##\s+|$)/.exec(body);
  if (!m) return [];
  const out: { q: string; a: string }[] = [];
  const qa = /\*\*([^*]+)\*\*\s*\n+([^\n*][^\n]*(?:\n(?!\*\*|##)[^\n]+)*)/g;
  for (const match of m[1].matchAll(qa)) {
    const q = match[1].trim();
    const a = match[2].replace(/\s+/g, ' ').trim();
    if (q && a) out.push({ q, a });
  }
  return out;
}

export function blogListPage(posts: PublicPost[]): HeadPage {
  const seo = routeSeo('/blog')!;
  return {
    path: '/blog',
    ...seo,
    body: `<h1>ব্লগ: সিভি ও চাকরির গাইড</h1><ul>${posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a>: ${esc(p.metaDescription)}</li>`).join('')}</ul>`,
    jsonLd: [crumbs([['HereWeGrow', '/'], ['Blog', '/blog']])],
  };
}

export function blogPostPage(post: PublicPost, liveSlugs: ReadonlySet<string>): HeadPage {
  const url = `${SITE}/blog/${post.slug}`;
  const box = freeCvCallout(post.slug);
  const imageUrls = (post.images ?? []).map((i) => fullImageUrl(i.src));
  const faqs = extractFaqFromMarkdown(post.body ?? '');
  return {
    path: `/blog/${post.slug}`,
    title: post.metaTitle.includes('HereWeGrow') ? post.metaTitle : `${post.metaTitle} | HereWeGrow`,
    description: post.metaDescription,
    ...(imageUrls[0] ? { image: imageUrls[0] } : {}),
    body: `<article lang="bn"><h1>${esc(post.title)}</h1>${renderMarkdown(post.body ?? '', { liveSlugs })}</article>${box ? `<aside><p><a href="${box.href}">${esc(box.text)}</a></p></aside>` : ''}`,
    jsonLd: [
      {
        '@type': 'Article',
        headline: post.title,
        description: post.metaDescription,
        inLanguage: 'bn',
        datePublished: post.publishedAt,
        dateModified: post.modifiedAt,
        mainEntityOfPage: url,
        image: imageUrls.length ? imageUrls : `${SITE}/og.jpg`,
        keywords: post.keywords.join(', '),
        author: { '@type': 'Person', name: 'Daloyar Hassan Shishir', url: `${SITE}/about` },
        publisher: { '@id': `${SITE}/#org` },
      },
      ...(faqs.length ? [{ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []),
      crumbs([['HereWeGrow', '/'], ['Blog', '/blog'], [post.title, `/blog/${post.slug}`]]),
    ],
  };
}

/** /sitemap-blog.xml: the blog page and every live post, including embedded images for Google Image Search. */
export function blogSitemapXml(posts: PublicPost[]): string {
  const last = posts.reduce((m, p) => (p.modifiedAt > m ? p.modifiedAt : m), '');
  const urls = [
    ...(posts.length ? [`  <url><loc>${SITE}/blog</loc><lastmod>${last.slice(0, 10)}</lastmod><priority>0.8</priority></url>`] : []),
    ...posts.map((p) => {
      const imgs = (p.images ?? [])
        .map((i) => `<image:image><image:loc>${esc(fullImageUrl(i.src))}</image:loc>${i.alt ? `<image:caption>${esc(i.alt)}</image:caption>` : ''}</image:image>`)
        .join('');
      return `  <url><loc>${SITE}/blog/${p.slug}</loc><lastmod>${p.modifiedAt.slice(0, 10)}</lastmod><priority>0.8</priority>${imgs}</url>`;
    }),
  ].join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}${urls ? '\n' : ''}</urlset>\n`;
}
