import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BlockView } from '../components/seo/Blocks';
import { LatestJobsBanner } from '../components/LatestJobsBanner';
import { Link } from '../lib/router';
import { setPageMeta } from '../lib/seo';
import { track, tracker } from '../lib/track';
import './salary.css';
import {
  BENCHMARKS, COMPANIES, INDUSTRIES, LEVEL_LABEL, SALARY_ANSWER, SALARY_AUTHOR, SALARY_BLOCKS, SALARY_CHECKED, SALARY_FAQ, SALARY_FAQ_HEADING, SALARY_LINKS,
  SALARY_LINKS_HEADING, SALARY_NOTE, SALARY_PATH, SALARY_SEO, SALARY_SOURCES, SALARY_STATS, SALARY_UPDATED, TRAINEE_ROWS, rangeText, type Company,
} from '../../shared/salaryPage';

const bn = (n: number | string): string => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const bnDate = (iso: string): string => { const [y, m, d] = iso.split('-').map(Number); return `${bn(d)} ${MONTHS[m - 1]} ${bn(y)}`; };
const tk = (n: number | null | undefined): string => (n ? `${bn(n.toLocaleString('en-IN'))} টাকা` : '—');
const SHOWN_ELSEWHERE = ['top-bank-trainee', 'industry-ranges'];
const MAX = 105000;

const STAGES = [
  { id: 'training', label: 'ট্রেনিং / প্রবেশন', hint: 'কনফার্মেশনের আগে' },
  { id: 'confirmed', label: 'কনফার্মেশনের পর', hint: 'স্থায়ী হওয়ার পর' },
  { id: 'current', label: 'বর্তমান বেতন', hint: 'এখন যা পাচ্ছেন' },
] as const;
const ROLE_HINTS = ['Management Trainee Officer (MTO)', 'Management Trainee', 'Probationary Officer', 'Trainee Assistant Officer', 'Junior Officer', 'Senior Officer', 'Assistant Manager', 'Executive', 'Software Engineer', 'Programme Officer', 'Medical Promotion Officer'];
const REPORT_ERR: Record<string, string> = {
  company: 'কোম্পানির নাম লিখুন।', role: 'পদের নাম লিখুন।', stage: 'বেতনের ধরন বেছে নিন।',
  monthly: 'মাসিক বেতন ৫,০০০ থেকে ২০,০০,০০০ টাকার মধ্যে সংখ্যায় লিখুন।', years: 'অভিজ্ঞতা ০ থেকে ৫০ বছরের মধ্যে দিন।', proofUrl: 'লিংকটি http বা https দিয়ে শুরু হতে হবে।',
};

const STEP_NAMES = ['কোম্পানি ও পদ', 'বেতনের ধরন', 'অঙ্ক', 'রিভিউ'] as const;

function ShareForm() {
  const [step, setStep] = useState(0);
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState<string>('');
  const [monthly, setMonthly] = useState('');
  const [years, setYears] = useState('');
  const [proof, setProof] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errs, setErrs] = useState<string[]>([]);
  const [fail, setFail] = useState('');
  const amount = Number(monthly.replace(/[,\s]/g, ''));
  const stageLabel = STAGES.find((x) => x.id === stage)?.label ?? '';

  const check = (n: number): string[] => {
    const e: string[] = [];
    if (n === 0) { if (!company.trim()) e.push('company'); if (!role.trim()) e.push('role'); }
    if (n === 1 && !stage) e.push('stage');
    if (n === 2) {
      if (!Number.isInteger(amount) || amount < 5000 || amount > 2000000) e.push('monthly');
      if (years !== '' && (!(Number(years) >= 0) || Number(years) > 50)) e.push('years');
    }
    if (n === 3 && proof && !/^https?:\/\/\S+$/i.test(proof)) e.push('proofUrl');
    return e;
  };
  const next = () => { const e = check(step); setErrs(e); if (!e.length) setStep(step + 1); };
  const back = () => { setErrs([]); setFail(''); setStep(Math.max(0, step - 1)); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = check(3); setErrs(bad); if (bad.length) return;
    setBusy(true); setFail('');
    try {
      const res = await fetch('/api/salary-report', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company, role, stage, monthly, years: years === '' ? null : Number(years), proofUrl: proof, website, vid: tracker.vid() }),
      });
      if (res.ok) { track('salary_report_submit'); setDone(true); }
      else {
        const b = (await res.json().catch(() => ({}))) as { errors?: unknown };
        if (res.status === 400 && Array.isArray(b.errors)) {
          const list = b.errors.filter((x): x is string => typeof x === 'string' && x in REPORT_ERR);
          setErrs(list);
          const at = list.includes('company') || list.includes('role') ? 0 : list.includes('stage') ? 1 : list.includes('monthly') || list.includes('years') ? 2 : 3;
          setStep(at);
        } else setFail(res.status === 429 ? 'একই ডিভাইস থেকে ঘণ্টায় তিনটির বেশি পাঠানো যায় না। একটু পরে আবার চেষ্টা করুন।' : 'পাঠানো যায়নি। একটু পরে আবার চেষ্টা করুন।');
      }
    } catch { setFail('ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।'); }
    setBusy(false);
  };

  if (done) return (
    <div className="sal-share sal-done" role="status">
      <div className="sal-tick">✓</div>
      <h3>ধন্যবাদ, আপনার তথ্য পেয়েছি</h3>
      <p>যাচাইয়ের পর এটি অন্য ফ্রেশারদের জন্য ব্যবহার হবে। একটি রিপোর্ট একা কখনো প্রকাশ হয় না।</p>
    </div>
  );
  const bad = (k: string) => (errs.includes(k) ? 'sal-bad' : '');
  return (
    <form className="sal-share" onSubmit={submit} noValidate>
      <div className="sal-share-grid">
        <div className="sal-share-side">
          <span className="sal-eyebrow sal-eyebrow-dark">কমিউনিটি ডেটা</span>
          <h2>আপনার বেতন জানান, অন্যদের পথ সহজ করুন</h2>
          <ol className="sal-steps">
            <li><b>১</b><span>নাম বা ফোন লাগে না। শুধু কোম্পানি, পদ ও বেতন।</span></li>
            <li><b>২</b><span>আমরা প্রতিটি রিপোর্ট যাচাই করি। অসঙ্গত অঙ্ক বাদ যায়।</span></li>
            <li><b>৩</b><span>একাধিক যাচাইকৃত রিপোর্ট জমলে তবেই কোম্পানির পাশে "স্ব-রিপোর্টেড" ব্যাজসহ রেঞ্জ দেখানো হবে।</span></li>
          </ol>
        </div>
        <div className="sal-share-fields">
          <ol className="sal-prog" aria-label={`ধাপ ${bn(step + 1)} এর ${bn(STEP_NAMES.length)}`}>
            {STEP_NAMES.map((n, i) => <li key={n} className={i === step ? 'on' : i < step ? 'ok' : ''} aria-current={i === step ? 'step' : undefined}><b>{i < step ? '✓' : bn(i + 1)}</b><span>{n}</span></li>)}
          </ol>

          {step === 0 && (
            <div className="sal-step">
              <label className={bad('company')}>কোম্পানি<input list="sal-cos" value={company} maxLength={80} onChange={(e) => setCompany(e.target.value)} placeholder="যেমন: City Bank" autoFocus /></label>
              <datalist id="sal-cos">{COMPANIES.map((c) => <option key={c.id} value={c.name} />)}</datalist>
              <label className={bad('role')}>পদ<input list="sal-roles" value={role} maxLength={80} onChange={(e) => setRole(e.target.value)} placeholder="যেমন: Management Trainee" /></label>
              <datalist id="sal-roles">{ROLE_HINTS.map((r) => <option key={r} value={r} />)}</datalist>
            </div>
          )}

          {step === 1 && (
            <fieldset className={`sal-step ${bad('stage')}`}>
              <legend>এটি কোন বেতন?</legend>
              <div className="sal-pills">
                {STAGES.map((st) => (
                  <button type="button" key={st.id} className={`sal-pill${stage === st.id ? ' on' : ''}`} aria-pressed={stage === st.id} onClick={() => setStage(st.id)}>
                    <b>{st.label}</b><small>{st.hint}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <div className="sal-step">
              <label className={bad('monthly')}>মাসিক মোট বেতন (টাকা)<input inputMode="numeric" value={monthly} onChange={(e) => setMonthly(e.target.value)} placeholder="যেমন: 80000" autoFocus />
                <small>{amount >= 5000 ? `আপনি লিখেছেন: ${tk(amount)}` : 'বোনাস ছাড়া মাসিক gross বেতন'}</small></label>
              <label className={bad('years')}>অভিজ্ঞতা (বছর, ঐচ্ছিক)<input inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} placeholder="ফ্রেশার হলে ০" /></label>
            </div>
          )}

          {step === 3 && (
            <div className="sal-step">
              <dl className="sal-recap">
                <div><dt>কোম্পানি</dt><dd>{company}</dd></div>
                <div><dt>পদ</dt><dd>{role}</dd></div>
                <div><dt>ধরন</dt><dd>{stageLabel}</dd></div>
                <div><dt>মাসিক বেতন</dt><dd>{tk(amount)}{years !== '' ? ` · ${bn(years)} বছর` : ''}</dd></div>
              </dl>
              <label className={bad('proofUrl')}>সার্কুলার বা প্রমাণের লিংক (ঐচ্ছিক)<input type="url" value={proof} maxLength={200} onChange={(e) => setProof(e.target.value)} placeholder="https://" />
                <small>লিংক দিলে রিপোর্ট দ্রুত যাচাই হয়।</small></label>
              <input className="sal-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
          )}

          {errs.length > 0 && <ul className="sal-errs" role="alert">{errs.map((k) => <li key={k}>{REPORT_ERR[k]}</li>)}</ul>}
          {fail && <p className="sal-errs" role="alert">{fail}</p>}
          <div className="sal-share-foot">
            {step > 0 && <button type="button" className="sal-ghost" onClick={back}>← পেছনে</button>}
            {step < 3
              ? <button key="next" type="button" className="sal-btn" onClick={next}>পরের ধাপ →</button>
              : <button key="send" className="sal-btn" type="submit" disabled={busy}>{busy ? 'পাঠানো হচ্ছে…' : 'বেতন জমা দিন'}</button>}
            {step === 3 && <span>আমরা আপনার নাম বা ফোন সংগ্রহ করি না। আসল নিয়োগকর্তার গোপন তথ্য দেবেন না।</span>}
          </div>
        </div>
      </div>
    </form>
  );
}

function Bars() {
  return (
    <div className="sal-card">
      <div className="sal-legend"><span><i className="sal-dot" style={{ background: 'var(--g5)' }} />ট্রেনিং চলাকালে</span><span><i className="sal-dot" style={{ background: 'var(--au)' }} />কনফার্মেশনের পর বৃদ্ধি</span></div>
      {TRAINEE_ROWS.map((r) => {
        const w1 = (r.during / MAX) * 100;
        const w2 = r.after ? ((r.after - r.during) / MAX) * 100 : 0;
        return (
          <div className="sal-row" key={r.org}>
            <div className="sal-nm">{r.org}<small>{r.programme}</small></div>
            <div className="sal-track" aria-hidden="true"><div className="sal-seg1" style={{ width: `${w1}%` }} />{r.after ? <div className="sal-seg2" style={{ left: `${w1}%`, width: `${w2}%` }} /> : null}</div>
            <div className="sal-val"><b>{tk(r.during)}</b>{r.after ? <> → <b>{tk(r.after)}</b></> : <span className="sal-muted"> (পরের ধাপ উল্লেখ নেই)</span>}</div>
          </div>
        );
      })}
      <p className="sal-note">সোর্স: <a href={SALARY_SOURCES[0].url} rel="noopener" target="_blank">{SALARY_SOURCES[0].title}</a>, <a href={SALARY_SOURCES[1].url} rel="noopener" target="_blank">MTB সার্কুলার</a>। শেষ যাচাই {SALARY_CHECKED}। সব অঙ্ক মাসিক।</p>
    </div>
  );
}

function Directory() {
  const [ind, setInd] = useState<string>('সব');
  const [sel, setSel] = useState<string[]>([]);
  const list = useMemo(() => COMPANIES.filter((c) => ind === 'সব' || c.industry === ind), [ind]);
  const picked = sel.map((id) => COMPANIES.find((c) => c.id === id)).filter((c): c is Company => !!c);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s.slice(-2), id]));
  return (
    <>
      <div className="sal-tabs" role="group" aria-label="ইন্ডাস্ট্রি">
        {['সব', ...INDUSTRIES].map((i) => <button key={i} type="button" className="sal-tab" aria-pressed={ind === i} onClick={() => setInd(i)}>{i}</button>)}
      </div>
      <div className="sal-dir">
        {list.map((c) => (
          <button key={c.id} type="button" className="sal-co" aria-pressed={sel.includes(c.id)} onClick={() => toggle(c.id)}>
            <span className="sal-pick">{sel.includes(c.id) ? '✓ নির্বাচিত' : '+ তুলনা'}</span>
            <div className="sal-ind">{c.industry}</div>
            <h3>{c.name}</h3>
            {c.programme && <div className="sal-muted" style={{ marginBottom: '.35rem' }}>{c.programme}</div>}
            {c.during ? <div className="sal-money">ট্রেইনি: <b>{tk(c.during)}</b>{c.after ? <> → <b>{tk(c.after)}</b></> : null}</div> : <div className="sal-muted">যাচাইকৃত এন্ট্রি বেতন পাওয়া যায়নি</div>}
            {c.selfNote && <div className="sal-muted" style={{ marginTop: '.25rem' }}>{c.selfNote} (স্ব-রিপোর্টেড)</div>}
            <div style={{ marginTop: '.6rem' }}><span className={`sal-badge sal-b-${c.level}`}>{LEVEL_LABEL[c.level]}</span></div>
          </button>
        ))}
      </div>
      {picked.length >= 2 && (
        <div className="sal-card sal-cmp" aria-live="polite">
          <table>
            <thead><tr><th scope="col" /> {picked.map((c) => <th key={c.id} scope="col">{c.name}</th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">ইন্ডাস্ট্রি</th>{picked.map((c) => <td key={c.id}>{c.industry}</td>)}</tr>
              <tr><th scope="row">প্রোগ্রাম</th>{picked.map((c) => <td key={c.id}>{c.programme ?? '—'}</td>)}</tr>
              <tr><th scope="row">ট্রেনিং চলাকালে</th>{picked.map((c) => <td key={c.id}>{tk(c.during)}</td>)}</tr>
              <tr><th scope="row">কনফার্মেশনের পর</th>{picked.map((c) => <td key={c.id}>{tk(c.after)}</td>)}</tr>
              <tr><th scope="row">অতিরিক্ত তথ্য</th>{picked.map((c) => <td key={c.id}>{c.selfNote ?? '—'}</td>)}</tr>
              <tr><th scope="row">ডেটার মান</th>{picked.map((c) => <td key={c.id}><span className={`sal-badge sal-b-${c.level}`}>{LEVEL_LABEL[c.level]}</span></td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** /top-companies-salary-bangladesh. The same facts as the prerendered HTML (shared/salaryHtml.ts), shown in the approved green and gold design. */
export function SalaryPage() {
  useEffect(() => setPageMeta(SALARY_SEO.title, SALARY_SEO.description, SALARY_PATH), []);
  const rest = SALARY_BLOCKS.filter((b) => !SHOWN_ELSEWHERE.includes(b.id));
  return (
    <div className="sal">
      <header className="sal-hero">
        <div className="wrap">
          <nav aria-label="অবস্থান" className="sal-crumb"><Link href="/">হোম</Link> / স্যালারি গাইড</nav>
          <span className="sal-eyebrow">HereWeGrow · Career Hub · স্যালারি গাইড</span>
          <h1>বাংলাদেশের টপ ব্যাংক ও কোম্পানির <em>ফ্রেশার বেতন</em> (২০২৬)</h1>
          <p className="sal-sub">ব্যাংক ও NBFI-র ম্যানেজমেন্ট ট্রেইনি প্রোগ্রামের বেতন, ইন্ডাস্ট্রি রেঞ্জ ও কোম্পানি ডিরেক্টরি। প্রতিটি সংখ্যার সঙ্গে সোর্স ও তারিখ দেওয়া আছে।</p>
        </div>
      </header>
      <div className="wrap">
        <div className="sal-answer">
          <h2>সংক্ষেপে উত্তর</h2>
          <p>{SALARY_ANSWER}</p>
          <div className="sal-stats">{SALARY_STATS.map((s) => <div className="sal-stat" key={s.label}><b>{s.value}</b><span>{s.label}</span></div>)}</div>
          <p className="sal-upd">সর্বশেষ আপডেট: {bnDate(SALARY_UPDATED)} · লেখক: {SALARY_AUTHOR.name}, HereWeGrow</p>
        </div>

        <section className="sal-sec" id="top-bank-trainee">
          <h2>টপ ব্যাংক ও NBFI: ম্যানেজমেন্ট ট্রেইনি বেতনের র‍্যাংকিং</h2>
          <p className="sal-lead">ট্রেনিং চলাকালে ঘোষিত মাসিক বেতন অনুযায়ী সাজানো। সমান হলে কনফার্মেশনের পরের বেতন ধরা হয়েছে। শুধু যাদের বেতন প্রকাশ্যে জানা গেছে তারা আছে।</p>
          <Bars />
        </section>

        <section className="sal-sec" id="industry-ranges">
          <h2>ইন্ডাস্ট্রি অনুযায়ী ফ্রেশারের আনুমানিক বেতন</h2>
          <p className="sal-lead">ক্যাটাগরি-ভিত্তিক আনুমানিক রেঞ্জ। উৎস ({' '}<a href={SALARY_SOURCES[2].url} rel="noopener" target="_blank" style={{ textDecoration: 'underline' }}>NextJobz</a>) তথ্য সংগ্রহের পদ্ধতি জানায়নি, তাই এগুলো কোনো নির্দিষ্ট কোম্পানির অফিশিয়াল বেতন নয়।</p>
          <div className="sal-bench">
            {BENCHMARKS.map((b) => (
              <div className="sal-bm" key={b.group}><h3>{b.group}</h3><div className="sal-rng">{rangeText(b.lo, b.hi)}<small className="sal-muted"> /মাস</small></div><p>{b.examples}</p><span className="sal-badge sal-b-cat">ইন্ডাস্ট্রি আনুমানিক</span></div>
            ))}
          </div>
        </section>

        <section className="sal-sec" id="directory">
          <h2>কোম্পানি ডিরেক্টরি ও তুলনা</h2>
          <p className="sal-lead">ইন্ডাস্ট্রি বেছে নিন। দুই-তিনটি কোম্পানিতে ক্লিক করে পাশাপাশি তুলনা করুন।</p>
          <Directory />
        </section>

        <section className="sal-sec" id="share"><ShareForm /></section>

        <div className="sal-blocks">
          {rest.map((b) => <BlockView key={b.id} b={b} />)}
          <section className="sal-faq"><h2 className="text-2xl sm:text-3xl">{SALARY_FAQ_HEADING}</h2><div style={{ marginTop: '.8rem' }}>{SALARY_FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>
        </div>

        <div className="sal-cta">
          <div><h2>ইন্টারভিউ কলের জন্য প্রস্তুত CV আছে?</h2><p>HWG CV Builder দিয়ে ব্যাংক ও MNC ট্রেইনি প্রোগ্রামের উপযোগী CV বানান।</p></div>
          <Link href="/builder" className="sal-btn">CV বানান →</Link>
        </div>

        <LatestJobsBanner limit={3} compact />

        <section className="sal-links" id="more"><h2 className="text-2xl">{SALARY_LINKS_HEADING}</h2><ul>{SALARY_LINKS.map((l) => <li key={l.href}><Link href={l.href}>{l.text}</Link></li>)}</ul></section>

        <footer className="sal-src">
          <b>সোর্স</b>
          <ul>{SALARY_SOURCES.map((s) => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.title}</a></li>)}</ul>
          <p>সর্বশেষ আপডেট {SALARY_UPDATED}, সোর্স শেষ যাচাই {SALARY_CHECKED}। লেখক: {SALARY_AUTHOR.name}।</p>
          <div className="sal-disc">{SALARY_NOTE}</div>
        </footer>
      </div>
    </div>
  );
}
