import { useState } from 'react';
import { useLang } from '../lib/lang';
import { tracker } from '../lib/track';

const PILL =
  'inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line bg-white px-3.5 text-sm font-medium text-ink transition hover:border-leaf hover:text-leaf';

export function ShareBar({ title, path, compact = false }: { title: string; path?: string; compact?: boolean }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== 'undefined'
      ? path
        ? `${window.location.origin}${path}`
        : window.location.href.split('#')[0]
      : `https://herewegrow.pro${path ?? ''}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      tracker.event('share_click', { method: 'copy', path: path ?? '' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const nativeShare = async () => {
    if (typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({ title, url });
      tracker.event('share_click', { method: 'native', path: path ?? '' });
    } catch {
      /* user cancelled */
    }
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;
  const fbHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? '' : 'rounded-xl border border-line bg-mist/60 px-4 py-3'}`}>
      <span className="mr-1 text-sm font-semibold text-muted">
        {t({ en: 'Share:', bn: 'শেয়ার করুন:' })}
      </span>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => tracker.event('share_click', { method: 'whatsapp', path: path ?? '' })}
        className={PILL}
      >
        WhatsApp
      </a>
      <a
        href={fbHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => tracker.event('share_click', { method: 'facebook', path: path ?? '' })}
        className={PILL}
      >
        Facebook
      </a>
      <button type="button" onClick={copy} className={PILL}>
        {copied ? t({ en: 'Copied!', bn: 'কপি হয়েছে!' }) : t({ en: 'Copy link', bn: 'লিংক কপি' })}
      </button>
      {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
        <button type="button" onClick={nativeShare} className={PILL}>
          {t({ en: 'More…', bn: 'আরও…' })}
        </button>
      )}
    </div>
  );
}
