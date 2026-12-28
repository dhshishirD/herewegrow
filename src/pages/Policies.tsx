import { useEffect } from 'react';
import { DISCLAIMER_SECTIONS, POLICY_UPDATED, PRIVACY_SECTIONS, TERMS_SECTIONS, type PolicySection } from '../../shared/trustPages';
import { useLang } from '../lib/lang';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';

type Para = { en: string; bn: string };

function Policy({ title, path, sections }: { title: Para; path: string; sections: PolicySection[] }) {
  const { t } = useLang();
  useEffect(() => setPageMeta(t(title), t(sections[0].p[0]), path), [t, title, sections, path]);
  return (
    <article className="wrap max-w-3xl py-14">
      <h1 className="text-4xl font-bold">{t(title)}</h1>
      <p className="mt-2 text-sm text-muted">{t(POLICY_UPDATED)}</p>
      {sections.map((s) => (
        <section key={s.h.en} className="mt-8">
          <h2 className="text-2xl font-bold">{t(s.h)}</h2>
          {s.p.map((p) => <p key={p.en} className="mt-3">{t(p)}</p>)}
        </section>
      ))}
    </article>
  );
}

export function PrivacyPage() {
  return <Policy path="/privacy" title={{ en: 'Privacy', bn: 'গোপনীয়তা নীতি' }} sections={PRIVACY_SECTIONS} />;
}

export function TermsPage() {
  return <Policy path="/terms" title={{ en: 'Terms and refunds', bn: 'শর্তাবলি ও রিফান্ড' }} sections={TERMS_SECTIONS} />;
}

export function DisclaimerPage() {
  return <Policy path="/disclaimer" title={{ en: 'Disclaimer', bn: 'দায়বদ্ধতা ও ডিসক্লেইমার' }} sections={DISCLAIMER_SECTIONS} />;
}

export function NotFound() {
  const { t } = useLang();
  useEffect(() => {
    setPageMeta(t({ en: 'Page not found', bn: 'পেজ পাওয়া যায়নি' }), '', window.location.pathname);
    // The server answers every unknown URL with the app shell (200), so tell search engines this is not a real page and
    // keep a made-up URL from becoming its own canonical.
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    const href = canonical?.getAttribute('href') ?? null;
    canonical?.removeAttribute('href');
    return () => {
      robots.remove();
      if (href) canonical?.setAttribute('href', href);
    };
  }, [t]);
  return (
    <section className="wrap max-w-2xl py-20">
      <h1 className="text-4xl font-bold">{t({ en: 'This page does not exist', bn: 'এই পেজটি নেই' })}</h1>
      <p className="mt-3 text-lg text-muted">
        {t({ en: 'HereWeGrow now offers CV services, templates and free job tools.', bn: 'HereWeGrow এখন সিভি সার্ভিস, টেমপ্লেট ও ফ্রি জব টুলস দেয়।' })}
      </p>
      <Link href="/" className="btn btn-primary mt-6">{t({ en: 'Go to the home page', bn: 'হোম পেজে যান' })}</Link>
    </section>
  );
}
