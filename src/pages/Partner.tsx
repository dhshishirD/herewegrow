// CV Partner: the public landing + apply + pay page, and the entry to the Partner Workspace.
// Logged-in partners with a running pass see the workspace at /partner and /partner/*; everyone else sees the landing.

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import terms from '../../content/partner-terms.md?raw';
import { PARTNER_PLANS } from '../../shared/plans';
import { discountedPrice } from '../../shared/promo';
import { PARTNER_WHATSAPP } from '../../shared/partner';
import { PageHead } from '../components/PageHead';
import { useAuth } from '../lib/auth';
import { num, taka, useLang } from '../lib/lang';
import { partnerApply, partnerErrorText, partnerMe, type PartnerMe } from '../lib/partner';
import { checkPromo, PROMO_ERRORS, savedPromo, type PromoCheck } from '../lib/promo';
import { setPageMeta } from '../lib/seo';
import { track, tracker } from '../lib/track';

const Workspace = lazy(() => import('./PartnerWorkspace'));

type B = { en: string; bn: string };

const INCLUDED: B[] = [
  { en: 'Partner Builder: all premium CV designs, no watermark, PDF, Word and an ATS version', bn: 'পার্টনার বিল্ডার: সব প্রিমিয়াম সিভি ডিজাইন, ওয়াটারমার্ক ছাড়া, PDF, Word ও ATS ভার্সন' },
  { en: 'Client folders: every client’s CV saved, searchable, one-tap WhatsApp', bn: 'ক্লায়েন্ট ফোল্ডার: প্রতিজনের সিভি সেভ, সার্চ, এক ট্যাপে হোয়াটসঅ্যাপ' },
  { en: 'Profession starters: Fresher, Nurse, Teacher, Banker, Gulf, Driver, IT and more, already filled with good sample text', bn: 'পেশা অনুযায়ী শুরু: ফ্রেশার, নার্স, শিক্ষক, ব্যাংকার, গালফ, ড্রাইভার, আইটি ও আরও, ভালো নমুনা লেখাসহ' },
  { en: 'Your own client link: the client fills a simple form and their details arrive ready in your folder', bn: 'আপনার নিজের লিংক: ক্লায়েন্ট সহজ ফর্ম পূরণ করলে তথ্য আপনার ফোল্ডারে তৈরি হয়ে আসে' },
  { en: 'Library: English phrase bank by profession, cover letter and email-application texts', bn: 'লাইব্রেরি: পেশাভিত্তিক ইংরেজি ফ্রেজ ব্যাংক, কভার লেটার ও ইমেইল আবেদনের লেখা' },
  { en: 'Marketing kit: ready Bangla post texts and reply scripts to get clients', bn: 'মার্কেটিং কিট: ক্লায়েন্ট পাওয়ার জন্য তৈরি বাংলা পোস্ট ও রিপ্লাই স্ক্রিপ্ট' },
  { en: 'Performance bonus: deliver more CVs, earn free extra days', bn: 'পারফরম্যান্স বোনাস: বেশি সিভি ডেলিভারি করলে বিনামূল্যে বাড়তি দিন' },
];

const STEPS: { t: B; d: B }[] = [
  { t: { en: 'Pick a pass and sign up', bn: 'পাস বেছে নিন ও সাইন আপ করুন' }, d: { en: 'Log in with your phone, accept the short terms, pay once by bKash or Nagad.', bn: 'ফোন দিয়ে লগইন, সংক্ষিপ্ত শর্তে সম্মতি, বিকাশ বা নগদে একবার পেমেন্ট।' } },
  { t: { en: 'Make a client CV in minutes', bn: 'কয়েক মিনিটে ক্লায়েন্টের সিভি বানান' }, d: { en: 'Choose the profession, replace the sample text with the client’s facts, download.', bn: 'পেশা বেছে নিন, নমুনা লেখার জায়গায় ক্লায়েন্টের তথ্য বসান, ডাউনলোড করুন।' } },
  { t: { en: 'Charge your own price', bn: 'নিজের দামে বিক্রি করুন' }, d: { en: 'What you charge your clients is your decision. We do not promise any income.', bn: 'ক্লায়েন্টের কাছ থেকে কত নেবেন সেটা আপনার সিদ্ধান্ত। আমরা আয়ের কোনো প্রতিশ্রুতি দিই না।' } },
];

const PLAN_TEXT: Record<string, { tag?: B; note: B; lines: B[] }> = {
  'partner-30': {
    tag: { en: 'Start here', bn: 'এখান থেকে শুরু' },
    note: { en: 'Try it with real clients', bn: 'আসল ক্লায়েন্ট দিয়ে চালিয়ে দেখুন' },
    lines: [{ en: 'Up to 30 client CVs', bn: 'সর্বোচ্চ ৩০টি ক্লায়েন্ট সিভি' }, { en: 'Small “Made with HWG” line at the end of the CV', bn: 'সিভির শেষে ছোট “Made with HWG” লাইন থাকে' }],
  },
  'partner-90': {
    note: { en: 'For steady work', bn: 'নিয়মিত কাজের জন্য' },
    lines: [{ en: 'Up to 100 client CVs', bn: 'সর্বোচ্চ ১০০টি ক্লায়েন্ট সিভি' }, { en: 'You can remove the HWG line', bn: 'HWG লাইন বন্ধ করতে পারবেন' }],
  },
  'partner-365': {
    tag: { en: 'Best value', bn: 'সবচেয়ে সাশ্রয়ী' },
    note: { en: 'For a serious CV business', bn: 'গুরুত্ব দিয়ে CV ব্যবসার জন্য' },
    lines: [{ en: 'Up to 500 client CVs every 3 months', bn: 'প্রতি ৩ মাসে সর্বোচ্চ ৫০০টি ক্লায়েন্ট সিভি' }, { en: 'Remove the HWG line + Partner badge', bn: 'HWG লাইন বন্ধ + পার্টনার ব্যাজ' }],
  },
};

const WHO_CAN_EARN: { tag: B; title: B; body: B }[] = [
  {
    tag: { en: 'Students', bn: 'শিক্ষার্থী' },
    title: { en: 'Online income for students in Bangladesh', bn: 'শিক্ষার্থীদের জন্য ঘরে বসে অনলাইনে ইনকাম' },
    body: {
      en: 'Earn money from home in Bangladesh using just your smartphone or laptop. Take orders from classmates, seniors, and job seekers without any heavy setup.',
      bn: 'ফোন বা ল্যাপটপ দিয়েই ঘরে বসে কাজ করুন। সহপাঠী, সিনিয়র ও চাকরিপ্রার্থীদের জন্য প্রফেশনাল সিভি ও কভার লেটার বানিয়ে আয় করুন।',
    },
  },
  {
    tag: { en: 'Freelancers & Typists', bn: 'ফ্রিল্যান্সার ও টাইপিস্ট' },
    title: { en: 'Earn money online by typing & CV writing', bn: 'বাংলা-ইংরেজি টাইপিং ও সিভি রাইটিং থেকে আয়' },
    body: {
      en: 'Turn typing and writing skills into a steady online income source in Bangladesh. Ready profession starters and our English phrase bank cut writing time to minutes.',
      bn: 'টাইপিং ও লেখার দক্ষতাকে কাজে লাগিয়ে বাস্তবসম্মত আয়ের উৎস গড়ুন। তৈরি নমুনা ও ইংরেজি ফ্রেজ ব্যাংক থাকায় কাজ শেষ হয় কয়েক মিনিটে।',
    },
  },
  {
    tag: { en: 'Computer & Print Shops', bn: 'কম্পিউটার ও প্রিন্ট দোকান' },
    title: { en: 'Upgrade from old Word bio-data', bn: 'পুরোনো ওয়ার্ড বায়োডাটার বদলে প্রিমিয়াম সিভি' },
    body: {
      en: 'Offer 26+ modern, ATS-friendly, and Europass-style PDF & Word CVs instead of outdated templates—and charge professional rates per client.',
      bn: 'দোকানে আসা চাকরিপ্রার্থীদের সাধারণ বায়োডাটার বদলে আধুনিক, ATS-বান্ধব ও ইউরোপাস ধাঁচের PDF/Word সিভি দিয়ে বেশি আয় করুন।',
    },
  },
  {
    tag: { en: 'Career Pages & Mentors', bn: 'ক্যারিয়ার পেজ ও মেন্টর' },
    title: { en: 'Monetize your job-seeker audience', bn: 'চাকরি-প্রস্তুতি অডিয়েন্স থেকে আয়' },
    body: {
      en: 'Share your personal intake link (herewegrow.pro/p/…) on Facebook or WhatsApp. Clients submit their info directly into your organized folder.',
      bn: 'ফেসবুক বা হোয়াটসঅ্যাপে আপনার নিজের ইনটেক লিংক শেয়ার করুন। ক্লায়েন্ট তথ্য দিলে তা সরাসরি আপনার ফোল্ডারে তৈরি হয়ে আসে।',
    },
  },
];

const FAQ: { q: B; a: B }[] = [
  { q: { en: 'Is HereWeGrow CV Partner a real online income site in Bangladesh?', bn: 'HereWeGrow CV Partner কি বাংলাদেশের আসল অনলাইনে ইনকাম প্ল্যাটফর্ম?' }, a: { en: 'Yes—it is a real skill-based online income tool, not an ad-clicking or survey app. You buy a Partner pass once, create high-demand CVs and cover letters for real job seekers, and keep 100% of what your clients pay you.', bn: 'হ্যাঁ—এটি বিজ্ঞাপন দেখা বা ক্লিকের অ্যাপ নয়, বরং দক্ষতাভিত্তিক বাস্তব অনলাইন আয়ের মাধ্যম। আপনি একবার পার্টনার পাস নিয়ে চাকরিপ্রার্থীদের জন্য সিভি ও কভার লেটার বানিয়ে দেবেন এবং ক্লায়েন্টের পেমেন্ট পুরোটাই আপনার থাকবে।' } },
  { q: { en: 'Can students earn money from home with only a mobile phone?', bn: 'শিক্ষার্থীরা কি শুধু মোবাইল দিয়ে ঘরে বসে আয় করতে পারবেন?' }, a: { en: 'Yes. The Partner Builder, client intake links, phrase bank, and PDF/Word downloads all work in a mobile browser—no computer or app installation required.', bn: 'হ্যাঁ। পার্টনার বিল্ডার, ক্লায়েন্ট লিংক, ফ্রেজ ব্যাংক এবং PDF/Word ডাউনলোড—সবই মোবাইলের ব্রাউজারে চলে, আলাদা অ্যাপ বা কম্পিউটার বাধ্যতামূলক নয়।' } },
  { q: { en: 'How do I find clients if I am just starting?', bn: 'নতুন শুরু করলে ক্লায়েন্ট কীভাবে পাব?' }, a: { en: 'Every Partner pass includes a Marketing Kit with ready Bangla Facebook/WhatsApp post scripts and reply templates, plus your own client intake link so people can order easily.', bn: 'প্রতিটি পার্টনার পাসের সাথে মার্কেটিং কিট (তৈরি বাংলা ফেসবুক/হোয়াটসঅ্যাপ পোস্ট ও রিপ্লাই স্ক্রিপ্ট) এবং আপনার নিজস্ব ইনটেক লিংক দেওয়া থাকে।' } },
  { q: { en: 'Will money be taken again automatically?', bn: 'টাকা কি আবার নিজে থেকে কেটে নেবে?' }, a: { en: 'No. You pay once. Nothing renews by itself. We remind you before the pass ends.', bn: 'না। একবার পেমেন্ট। নিজে থেকে কিছু নবায়ন হয় না। মেয়াদ শেষের আগে মনে করিয়ে দেব।' } },
  { q: { en: 'Do I get a free client place back if I delete a client?', bn: 'ক্লায়েন্ট মুছলে কি জায়গা ফিরে পাব?' }, a: { en: 'No. Places are counted when a folder is created. You can delete a client’s details any time for their privacy.', bn: 'না। ফোল্ডার তৈরির সময় জায়গা গোনা হয়। ক্লায়েন্টের গোপনীয়তার জন্য যেকোনো সময় তথ্য মুছতে পারবেন।' } },
  { q: { en: 'What if I buy again before the pass ends?', bn: 'মেয়াদ শেষের আগে আবার কিনলে?' }, a: { en: 'The new days are added after your current end date. No day is lost.', bn: 'নতুন দিনগুলো বর্তমান মেয়াদের পরে যোগ হবে। কোনো দিন নষ্ট হবে না।' } },
  { q: { en: 'Is my clients’ information safe?', bn: 'ক্লায়েন্টের তথ্য কি নিরাপদ?' }, a: { en: 'Each partner sees only their own clients. We never ask for NID or passport numbers. You can delete a client or export their data any time.', bn: 'প্রতিজন পার্টনার শুধু নিজের ক্লায়েন্ট দেখেন। NID বা পাসপোর্ট নম্বর চাই না। যেকোনো সময় ক্লায়েন্ট মুছতে বা তথ্য এক্সপোর্ট করতে পারবেন।' } },
];

const cleanTerms = terms.replace(/<!--[\s\S]*?-->/g, '').replace(/\*\*/g, '').replace(/^## /gm, '').trim();

export function PartnerRoute({ path }: { path: string }) {
  const { user, ready } = useAuth();
  const [me, setMe] = useState<PartnerMe | null | undefined>(undefined);
  const userId = user?.id;
  const load = useCallback(async () => {
    if (!userId) return setMe(null);
    const r = await partnerMe();
    setMe(r.ok ? r.value : null);
  }, [userId]);
  useEffect(() => {
    if (ready) void load();
  }, [ready, load]);

  if (!ready || !user) return <Landing me={null} reload={load} />;
  if (me === undefined) return <div className="wrap py-24 text-muted">{'Opening your Partner Workspace…'}</div>;
  if (me?.applied && me.active && path !== '/partner/plans') {
    return (
      <Suspense fallback={<div className="wrap py-24 text-muted">{'Loading Partner Workspace…'}</div>}>
        <Workspace me={me} path={path} reload={load} />
      </Suspense>
    );
  }
  return <Landing me={me} reload={load} />;
}

function Landing({ me, reload }: { me: PartnerMe | null; reload: () => Promise<void> }) {
  const { t, lang } = useLang();
  const { user, openLogin, loginOpen } = useAuth();
  const [plan, setPlan] = useState('partner-30');
  const [name, setName] = useState('');
  const [fb, setFb] = useState('');
  const [where, setWhere] = useState('');
  const [agree, setAgree] = useState(false);
  const [code, setCode] = useState(savedPromo);
  const [promo, setPromo] = useState<PromoCheck | null>(null);
  const [promoMsg, setPromoMsg] = useState<B | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [started, setStarted] = useState(false);

  const title = t({ en: 'Online Income BD: Earn Money Making CVs | HereWeGrow CV Partner', bn: 'অনলাইনে ইনকাম (Online Income BD): সিভি বানিয়ে আয় করুন | HereWeGrow' });
  const h1 = t({ en: 'HWG CV Partner: Real Online Income Making CVs on Your Phone', bn: 'HWG সিভি পার্টনার: ফোন দিয়েই সিভি বানিয়ে অনলাইনে ইনকাম' });
  const intro = t({
    en: 'A real online income site in Bangladesh—not an ad-clicking app. Make professional CVs, Europass CVs, and cover letters from home, set your own prices, and keep 100% of your client payments.',
    bn: 'বাংলাদেশে অনলাইনে ইনকাম করার বাস্তবসম্মত ও দক্ষতাভিত্তিক মাধ্যম—কোনো অ্যাড-ক্লিকিং অ্যাপ নয়। ঘরে বসেই প্রফেশনাল সিভি, ইউরোপাস সিভি ও কভার লেটার বানিয়ে আয় করুন; দাম আপনিই ঠিক করবেন।',
  });
  const metaDesc = t({
    en: 'Real online income site in Bangladesh: earn money from home by making professional CVs, Europass CVs & cover letters. 26+ designs, client intake link, bKash/Nagad.',
    bn: 'অনলাইনে ইনকাম করার বাস্তবসম্মত মাধ্যম (Real Online Income Site in Bangladesh)—সিভি, ইউরোপাস সিভি ও কভার লেটার বানিয়ে আয় করুন। ২৬+ ডিজাইন, ক্লায়েন্ট লিংক ও বিকাশ/নগদ পেমেন্ট।',
  });
  useEffect(() => setPageMeta(title, metaDesc, '/partner'), [title, metaDesc]);
  useEffect(() => track('partner_landing_view'), []);
  useEffect(() => {
    if (!name && me?.name) setName(me.name);
    else if (!name && user?.name) setName(user.name);
  }, [me?.name, user?.name, name]);

  const touch = () => {
    if (!started) {
      setStarted(true);
      track('partner_apply_start');
    }
  };

  const setup = !!user && !!me?.hasPass && !me.applied;
  const discount = promo?.ok && promo.kind === 'discount' ? promo : null;
  const priceOf = (list: number) => (discount ? discountedPrice(list, discount) : list);
  const chosen = PARTNER_PLANS.find((p) => p.id === plan)!;

  const applyCode = async () => {
    if (!code.trim()) return;
    const r = await checkPromo(code, plan);
    if (r.ok && r.kind === 'discount') {
      setPromo(r);
      setPromoMsg(null);
    } else {
      setPromo(null);
      setPromoMsg(r.ok ? { en: 'This code is not for Partner passes.', bn: 'এই কোড পার্টনার পাসের জন্য নয়।' } : PROMO_ERRORS[r.error] ?? PROMO_ERRORS.generic);
    }
  };

  const go = async () => {
    setError('');
    if (!user) {
      setPending(true);
      openLogin();
      return;
    }
    if (name.trim().length < 2) return setError(t({ en: 'Please write your name.', bn: 'আপনার নাম লিখুন।' }));
    if (!agree) return setError(t({ en: 'Please tick the Partner Terms to continue.', bn: 'এগিয়ে যেতে পার্টনার শর্তে টিক দিন।' }));
    setBusy(true);
    const a = await partnerApply({ name: name.trim(), fbLink: fb.trim(), sellsWhere: where.trim(), terms: true });
    if (!a.ok) {
      setBusy(false);
      return setError(a.error === 'link' ? t({ en: 'The Facebook link does not look right.', bn: 'ফেসবুক লিংকটি ঠিক মনে হচ্ছে না।' }) : partnerErrorText(a.error, t));
    }
    if (setup) {
      setBusy(false);
      await reload();
      return;
    }
    track('partner_checkout_start', { plan });
    track('checkout_click', { product: plan });
    try {
      const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: plan, lang, promo: discount?.code, vid: tracker.vid() }) });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; paymentUrl?: string; error?: string };
      if (d.ok && d.paymentUrl) {
        window.location.href = d.paymentUrl;
        return;
      }
      if (d.error === 'promo') {
        setPromo(null);
        setPromoMsg({ en: 'This code cannot be used now.', bn: 'এই কোডটি এখন ব্যবহার করা যাবে না।' });
      } else setError(t({ en: 'The payment page did not open. Please try again in a minute.', bn: 'পেমেন্ট পেজ খোলেনি। এক মিনিট পরে আবার চেষ্টা করুন।' }));
    } catch {
      setError(t({ en: 'No connection. Please try again.', bn: 'নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।' }));
    }
    setBusy(false);
    void reload();
  };

  // After logging in from the button, carry on. If the login box is closed without logging in, forget it.
  useEffect(() => {
    if (!pending || loginOpen) return;
    setPending(false);
    if (user) void go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loginOpen, pending]);

  const ended = me?.applied && !me.active;
  const waLink = `https://wa.me/${PARTNER_WHATSAPP}?text=${encodeURIComponent('Hello HereWeGrow, I have a question about the CV Partner pass.')}`;

  return (
    <>
      <PageHead crumbs={[{ href: '/partner', label: { en: 'CV Partner', bn: 'সিভি পার্টনার' } }]} title={h1} intro={intro} />
      <section className="wrap max-w-5xl py-10">
        {setup && (
          <p role="status" className="mb-8 rounded-xl bg-leaf-soft px-5 py-4 font-semibold text-leaf-dark">
            {t({ en: 'Your Partner pass is active. Add your name and accept the terms below to open your workspace.', bn: 'আপনার পার্টনার পাস চালু আছে। ওয়ার্কস্পেস খুলতে নিচে নাম লিখে শর্তে টিক দিন।' })}
          </p>
        )}
        {ended && (
          <p role="status" className="mb-8 rounded-xl bg-leaf-soft px-5 py-4 font-semibold text-leaf-dark">
            {me?.suspended
              ? t({ en: 'This account is paused. Please contact us on WhatsApp.', bn: 'এই অ্যাকাউন্ট সাময়িক বন্ধ। হোয়াটসঅ্যাপে যোগাযোগ করুন।' })
              : t({ en: 'Your Partner pass has ended. Your clients are safe. Pick a pass below to open the workspace again.', bn: 'আপনার পার্টনার পাসের মেয়াদ শেষ। ক্লায়েন্টদের তথ্য নিরাপদ আছে। ওয়ার্কস্পেস আবার খুলতে নিচ থেকে পাস নিন।' })}
          </p>
        )}

        <div className="mb-10 rounded-2xl border border-leaf/25 bg-leaf-soft/60 p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-leaf-dark">
                {t({ en: 'Real Online Income Source in Bangladesh', bn: 'দক্ষতাভিত্তিক অনলাইনে ইনকাম (বাস্তব সার্ভিস ব্যবসা)' })}
              </p>
              <h2 className="text-xl font-bold text-ink sm:text-2xl">
                {t({ en: 'Skill-based income—not fake click or survey apps', bn: 'ভুয়া ক্লিক অ্যাপ নয়—সার্ভিস দিয়ে প্রকৃত আয়' })}
              </h2>
              <p className="max-w-2xl text-sm text-muted">
                {t({
                  en: 'Every day thousands of job seekers in Bangladesh need ATS CVs, Europass CVs, and cover letters. With one Partner pass, you deliver agency-grade files in minutes and keep 100% of what you charge.',
                  bn: 'বাংলাদেশে প্রতিদিন হাজার হাজার চাকরিপ্রার্থীর ATS সিভি, ইউরোপাস সিভি ও কভার লেটার দরকার হয়। একটি পার্টনার পাস নিয়ে কয়েক মিনিটে প্রফেশনাল ফাইল বানিয়ে দিন আর ক্লায়েন্টের পেমেন্ট পুরোটাই নিজের রাখুন।',
                })}
              </p>
            </div>
            <a href="#plans" className="btn btn-primary shrink-0">{t({ en: 'See passes & start →', bn: 'পাস দেখুন ও শুরু করুন →' })}</a>
          </div>
        </div>

        <h2 className="text-2xl font-bold">{t({ en: 'Who can earn with HereWeGrow CV Partner?', bn: 'কারা এখান থেকে অনলাইনে আয় করতে পারবেন?' })}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {WHO_CAN_EARN.map((item) => (
            <div key={item.tag.en} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <span className="inline-block rounded-full bg-leaf/10 px-2.5 py-0.5 text-xs font-semibold text-leaf-dark">{t(item.tag)}</span>
              <h3 className="mt-2 text-lg font-bold text-ink">{t(item.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{t(item.body)}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
          <h2 className="text-xl font-bold text-ink">{t({ en: 'Transparent example math (not an income guarantee)', bn: 'স্বচ্ছ আয়ের হিসাবের উদাহরণ (কোনো আয়ের গ্যারান্টি নয়)' })}</h2>
          <p className="mt-1 text-sm text-muted">
            {t({
              en: 'You decide your own price per CV (typically ৳150–৳500+ in Bangladesh depending on Fresher, Experienced, or Europass CV). Here is how your pass cost breaks down:',
              bn: 'প্রতিটি সিভির দাম আপনিই ঠিক করবেন (বাংলাদেশে সাধারণত ফ্রেশার, অভিজ্ঞ বা ইউরোপাস সিভি ভেদে ৳১৫০–৳৫০০+ নেওয়া হয়)। নিচে আপনার পাসের খরচের হিসাব দেখুন:',
            })}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-mist/60 p-4">
              <div className="text-xs font-semibold text-muted">{t({ en: 'Starter (30 days · ৳299)', bn: 'স্টার্টার (৩০ দিন · ৳২৯৯)' })}</div>
              <div className="mt-1 text-lg font-bold text-ink">{t({ en: '~৳10 per client CV', bn: 'প্রতি সিভি ~৳১০ খরচ' })}</div>
              <div className="mt-0.5 text-xs text-muted">{t({ en: 'Up to 30 client CVs included', bn: 'সর্বোচ্চ ৩০টি ক্লায়েন্ট সিভি' })}</div>
            </div>
            <div className="rounded-xl bg-mist/60 p-4">
              <div className="text-xs font-semibold text-muted">{t({ en: 'Steady (90 days · ৳699)', bn: 'নিয়মিত (৯০ দিন · ৳৬৯৯)' })}</div>
              <div className="mt-1 text-lg font-bold text-ink">{t({ en: '~৳7 per client CV', bn: 'প্রতি সিভি ~৳৭ খরচ' })}</div>
              <div className="mt-0.5 text-xs text-muted">{t({ en: 'Up to 100 client CVs + white-label', bn: '১০০টি সিভি + HWG লাইন রিমুভ' })}</div>
            </div>
            <div className="rounded-xl bg-mist/60 p-4">
              <div className="text-xs font-semibold text-muted">{t({ en: 'Year (365 days · ৳1,999)', bn: 'বার্ষিক (৩৬৫ দিন · ৳১,৯৯৯)' })}</div>
              <div className="mt-1 text-lg font-bold text-ink">{t({ en: '~৳4 per client CV', bn: 'প্রতি সিভি ~৳৪ খরচ' })}</div>
              <div className="mt-0.5 text-xs text-muted">{t({ en: 'Up to 500 CVs / 3 months + badge', bn: 'প্রতি ৩ মাসে ৫০০টি সিভি + ব্যাজ' })}</div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold">{t({ en: 'What you get', bn: 'কী পাচ্ছেন' })}</h2>
            <ul className="mt-4 space-y-3">
              {INCLUDED.map((x) => (
                <li key={x.en} className="flex gap-3">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1.5 h-3.5 w-3.5 shrink-0 text-leaf"><path d="M2 8.5l3.5 3.5L14 4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span>{t(x)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{t({ en: 'How it works', bn: 'কীভাবে কাজ করে' })}</h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map((s, i) => (
                <li key={s.t.en} className="flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-leaf text-white font-semibold">{num(i + 1, lang)}</span>
                  <div><p className="font-semibold">{t(s.t)}</p><p className="text-muted">{t(s.d)}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {!setup && <>
        <h2 id="plans" className="mt-14 text-2xl font-bold">{t({ en: 'Choose your pass', bn: 'আপনার পাস বেছে নিন' })}</h2>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <div>
            <label className="label" htmlFor="partner-promo">{t({ en: 'Promo code', bn: 'প্রোমো কোড' })}</label>
            <div className="flex gap-2">
              <input id="partner-promo" className="field max-w-[12rem] uppercase" value={code} maxLength={24} autoComplete="off" onChange={(e) => { setCode(e.target.value); setPromo(null); setPromoMsg(null); }} onKeyDown={(e) => e.key === 'Enter' && void applyCode()} />
              <button type="button" className="btn btn-quiet bg-white" disabled={!code.trim()} onClick={() => void applyCode()}>{t({ en: 'Apply', bn: 'প্রয়োগ' })}</button>
            </div>
          </div>
          {discount && <p role="status" className="text-sm text-leaf-dark">{t({ en: `Code ${discount.code} applied. Prices below include it.`, bn: `কোড ${discount.code} প্রয়োগ হয়েছে। নিচের দামে ধরা আছে।` })}</p>}
          {promoMsg && <p role="alert" className="text-sm text-red-800">{t(promoMsg)}</p>}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3" role="radiogroup" aria-label={t({ en: 'Partner pass', bn: 'পার্টনার পাস' })}>
          {PARTNER_PLANS.map((p) => {
            const x = PLAN_TEXT[p.id];
            const on = plan === p.id;
            return (
              <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setPlan(p.id)}
                className={`relative flex flex-col rounded-2xl bg-white p-5 text-left transition ${on ? 'ring-2 ring-leaf shadow-lg' : 'ring-1 ring-line hover:shadow-md'}`}>
                <span className="flex min-h-7 items-center justify-between gap-2">
                  <span className="text-lg font-bold">{t(p.name)}</span>
                  {x.tag && <span className="rounded bg-gold-soft px-2 py-0.5 text-sm font-semibold text-gold">{t(x.tag)}</span>}
                </span>
                <span className="mt-3 font-display text-3xl font-bold">
                  {discount && <span className="mr-2 text-lg font-normal text-muted line-through">{taka(p.price, lang)}</span>}
                  {taka(priceOf(p.price), lang)}
                  <span className="ml-1.5 font-body text-base font-normal text-muted">/ {t({ en: `${p.days} days`, bn: `${num(p.days, 'bn')} দিন` })}</span>
                </span>
                <span className="mt-1 text-sm text-muted">{t(x.note)}</span>
                <ul className="mt-3 space-y-1 text-sm">{x.lines.map((l) => <li key={l.en}>• {t(l)}</li>)}</ul>
              </button>
            );
          })}
        </div>

        </>}

        <div className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-line md:p-6">
          <h2 className="text-xl font-bold">{t({ en: 'Your details', bn: 'আপনার তথ্য' })}</h2>
          <p className="mt-1 text-sm text-muted">{t({ en: 'You log in with your mobile number. Only your name is required.', bn: 'মোবাইল নম্বর দিয়ে লগইন করবেন। শুধু নাম আবশ্যক।' })}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block"><span className="label">{t({ en: 'Your name', bn: 'আপনার নাম' })}</span>
              <input className="field" value={name} maxLength={80} onFocus={touch} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
            <label className="block"><span className="label">{t({ en: 'Facebook page or profile link (optional)', bn: 'ফেসবুক পেজ বা প্রোফাইল লিংক (ঐচ্ছিক)' })}</span>
              <input className="field" value={fb} maxLength={200} onFocus={touch} onChange={(e) => setFb(e.target.value)} inputMode="url" /></label>
            <label className="block md:col-span-2"><span className="label">{t({ en: 'Where do you sell CVs? (optional)', bn: 'কোথায় সিভি বিক্রি করেন? (ঐচ্ছিক)' })}</span>
              <input className="field" value={where} maxLength={200} onFocus={touch} onChange={(e) => setWhere(e.target.value)} placeholder={t({ en: 'Facebook group, WhatsApp, shop…', bn: 'ফেসবুক গ্রুপ, হোয়াটসঅ্যাপ, দোকান…' })} /></label>
          </div>
          <label className="mt-4 flex items-start gap-3">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={agree} onChange={(e) => { setAgree(e.target.checked); touch(); }} />
            <span>{t({ en: 'I have read and accept the Partner Terms.', bn: 'আমি পার্টনার শর্ত পড়েছি এবং মেনে নিচ্ছি।' })}{' '}
              <button type="button" className="font-semibold text-leaf underline" onClick={() => setShowTerms((v) => !v)}>{showTerms ? t({ en: 'Hide', bn: 'লুকান' }) : t({ en: 'Read', bn: 'পড়ুন' })}</button></span>
          </label>
          {showTerms && <div className="mt-3 max-h-72 overflow-auto whitespace-pre-line rounded-lg bg-mist p-4 text-sm">{cleanTerms}</div>}
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-red-800">{error}</p>}
          <button type="button" className="btn btn-primary mt-5 w-full !min-h-12 text-[1.05rem] md:w-auto" disabled={busy} onClick={() => void go()}>
            {busy ? '…' : setup
              ? t({ en: 'Open my workspace', bn: 'আমার ওয়ার্কস্পেস খুলুন' })
              : user
              ? t({ en: `Pay ${taka(priceOf(chosen.price), 'en')} and start`, bn: `${taka(priceOf(chosen.price), 'bn')} পেমেন্ট করে শুরু করুন` })
              : t({ en: 'Log in to continue', bn: 'চালিয়ে যেতে লগইন করুন' })}
          </button>
          <p className="mt-2 text-sm text-muted">{t({ en: 'Pay by bKash, Nagad or Rocket. One payment, no auto-renewal.', bn: 'বিকাশ, নগদ বা রকেটে পেমেন্ট। একবারের পেমেন্ট, অটো-নবায়ন নেই।' })}</p>
        </div>

        <h2 className="mt-14 text-2xl font-bold">{t({ en: 'Questions', bn: 'প্রশ্ন-উত্তর' })}</h2>
        <div className="mt-4 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
          {FAQ.map((f) => (
            <details key={f.q.en} className="group p-4">
              <summary className="cursor-pointer list-none font-semibold">{t(f.q)}</summary>
              <p className="mt-2 text-muted">{t(f.a)}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          {t({ en: 'More questions? ', bn: 'আরও প্রশ্ন? ' })}
          <a className="font-semibold text-leaf underline" href={waLink} target="_blank" rel="noreferrer" onClick={() => track('cta_whatsapp_click', { where: 'partner' })}>{t({ en: 'Ask on WhatsApp', bn: 'হোয়াটসঅ্যাপে জিজ্ঞাসা করুন' })}</a>
        </p>
      </section>
    </>
  );
}
