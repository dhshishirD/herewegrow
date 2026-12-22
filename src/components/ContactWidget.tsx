// "Message us": a floating button with a small form, and the same form inline on /contact.
// Visitor text goes to /api/contact only; nothing here can affect the rest of the site.

import { useEffect, useState, type FormEvent } from 'react';
import { CONTACT_DETAILS } from '../../shared/trustPages';
import { useLang } from '../lib/lang';
import { setPageMeta } from '../lib/seo';
import { Link, usePath } from '../lib/router';
import { gaEvent, track, tracker } from '../lib/track';
import { whatsappLink } from '../lib/whatsapp';

const FIELD_ERRORS: Record<string, { en: string; bn: string }> = {
  name: { en: 'Enter your name.', bn: 'আপনার নাম লিখুন।' },
  phone: { en: 'Enter a valid mobile number like 01XXXXXXXXX.', bn: 'সঠিক মোবাইল নম্বর দিন, যেমন 01XXXXXXXXX।' },
  email: { en: 'That email does not look right.', bn: 'ইমেইলটি সঠিক মনে হচ্ছে না।' },
  message: { en: 'Write a short message.', bn: 'একটি ছোট বার্তা লিখুন।' },
};

type Result = { kind: 'idle' } | { kind: 'sent' } | { kind: 'failed'; fields: string[] };

export function ContactForm() {
  const { t } = useLang();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>({ kind: 'idle' });

  const wa = (
    <a className="btn btn-quiet" href={whatsappLink('Hello HereWeGrow')} target="_blank" rel="noreferrer">
      {t({ en: 'Message us on WhatsApp', bn: 'হোয়াটসঅ্যাপে মেসেজ করুন' })}
    </a>
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, message, website, page: window.location.pathname, vid: tracker.vid(), utmSource: tracker.source() }),
      });
      if (res.ok) {
        track('contact_submit');
        gaEvent('lead_or_order_submit', { kind: 'contact' });
        setResult({ kind: 'sent' });
      } else {
        const b = (await res.json().catch(() => ({}))) as { errors?: unknown };
        const fields = res.status === 400 && Array.isArray(b.errors) ? b.errors.filter((x): x is string => typeof x === 'string' && x in FIELD_ERRORS) : [];
        setResult({ kind: 'failed', fields });
      }
    } catch {
      setResult({ kind: 'failed', fields: [] });
    }
    setBusy(false);
  };

  if (result.kind === 'sent') {
    return (
      <div role="status" className="space-y-4">
        <p className="font-semibold">{t({ en: 'Thank you! We will call or message you soon.', bn: 'ধন্যবাদ! আমরা শীঘ্রই আপনাকে কল বা মেসেজ করব।' })}</p>
        {wa}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label className="label" htmlFor="contact-name">{t({ en: 'Your name', bn: 'আপনার নাম' })}</label>
        <input id="contact-name" className="field" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="contact-phone">{t({ en: 'Mobile number', bn: 'মোবাইল নম্বর' })}</label>
        <input id="contact-phone" className="field" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" maxLength={16} value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="contact-message">{t({ en: 'Message', bn: 'বার্তা' })}</label>
        <textarea id="contact-message" className="field" rows={4} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <button type="submit" className="btn btn-primary w-full" disabled={busy || !name.trim() || !phone.trim() || !message.trim()}>
        {t({ en: 'Send message', bn: 'বার্তা পাঠান' })}
      </button>
      {result.kind === 'failed' && (
        <div role="alert" className="space-y-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {result.fields.length > 0 ? (
            <ul>{result.fields.map((f) => <li key={f}>{t(FIELD_ERRORS[f])}</li>)}</ul>
          ) : (
            <p>{t({ en: 'We could not send your message. Please message us on WhatsApp instead.', bn: 'বার্তা পাঠানো যায়নি। অনুগ্রহ করে হোয়াটসঅ্যাপে মেসেজ করুন।' })}</p>
          )}
          {result.fields.length === 0 && wa}
        </div>
      )}
    </form>
  );
}

export function ContactWidget() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const path = usePath();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (path === '/contact' || path.startsWith('/admin')) return null;

  return (
    <>
      <button type="button" className="no-print btn btn-primary fixed bottom-4 left-4 z-30 shadow-lg max-md:!min-h-9 max-md:!px-3 max-md:bottom-2.5 max-md:left-2.5 max-md:rounded-full max-md:text-xs max-md:opacity-95" onClick={() => setOpen(true)}>
        {t({ en: 'Message us', bn: 'মেসেজ করুন' })}
      </button>
      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/50 p-0 sm:p-6" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="contact-title" className="relative w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-6 sm:p-8 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="contact-title" className="text-2xl font-bold">{t({ en: 'Message us', bn: 'আমাদের মেসেজ করুন' })}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label={t({ en: 'Close', bn: 'বন্ধ করুন' })} className="-mr-2 -mt-1 rounded-full p-2 text-muted hover:bg-mist hover:text-ink">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="mt-5"><ContactForm /></div>
          </div>
        </div>
      )}
    </>
  );
}

export function ContactPage() {
  const { t } = useLang();
  useEffect(() => setPageMeta('Contact us', CONTACT_DETAILS.intro.en, '/contact'), []);
  return (
    <div className="wrap max-w-4xl py-14">
      <h1 className="text-4xl font-bold">{t({ en: 'Contact us', bn: 'যোগাযোগ' })}</h1>
      <p className="mt-3 max-w-2xl text-muted">{t(CONTACT_DETAILS.intro)}</p>
      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1fr]">
        <div className="relative rounded-2xl bg-white p-6 ring-1 ring-line">
          <ContactForm />
        </div>
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">{t(CONTACT_DETAILS.heading)}</h2>
          <div className="space-y-3">
            {CONTACT_DETAILS.cards.map((c) => (
              <div key={c.label.en} className="rounded-xl bg-white p-4 ring-1 ring-line">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t(c.label)}</p>
                <p className="mt-1 font-semibold text-ink">{t(c.value)}</p>
                <p className="mt-1 text-sm text-muted">{t(c.note)}</p>
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-semibold text-ink">{t(CONTACT_DETAILS.checklistHeading)}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted">
              {CONTACT_DETAILS.checklist.map((item) => <li key={item.en}>{t(item)}</li>)}
            </ul>
          </div>
        </div>
      </div>
      <section className="mt-14 border-t border-line pt-10">
        <h2 className="text-2xl font-bold">{t(CONTACT_DETAILS.faqHeading)}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {CONTACT_DETAILS.faq.map((f) => (
            <div key={f.q.en} className="rounded-xl bg-white p-5 ring-1 ring-line">
              <h3 className="font-semibold text-ink">{t(f.q)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{t(f.a)}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-5 text-sm">
          <Link href="/services" className="text-leaf hover:underline">{t({ en: 'CV Services', bn: 'সিভি সার্ভিস' })}</Link>
          <Link href="/about" className="text-leaf hover:underline">{t({ en: 'About HereWeGrow', bn: 'আমাদের সম্পর্কে' })}</Link>
          <Link href="/privacy" className="text-leaf hover:underline">{t({ en: 'Privacy Policy', bn: 'গোপনীয়তা নীতি' })}</Link>
          <Link href="/terms" className="text-leaf hover:underline">{t({ en: 'Terms & Refunds', bn: 'শর্তাবলি ও রিফান্ড' })}</Link>
        </div>
      </section>
    </div>
  );
}
