import { useState } from 'react';
import { buildIntro, buildStar, speakingSeconds, wordCount } from '../../../shared/interviewLogic';
import { track } from '../../lib/track';

export function AnswerBuilders() {
  const [present, setPresent] = useState('');
  const [past, setPast] = useState('');
  const [future, setFuture] = useState('');

  const [sit, setSit] = useState('');
  const [task, setTask] = useState('');
  const [act, setAct] = useState('');
  const [res, setRes] = useState('');

  const [copied, setCopied] = useState<'intro' | 'star' | null>(null);

  const introOut = buildIntro({ present, past, future });
  const starOut = buildStar({ situation: sit, task, action: act, result: res });

  const copy = (which: 'intro' | 'star', text: string) => {
    if (!text) return;
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(which);
      track('interview_builder_copy', { which });
      setTimeout(() => setCopied((c) => (c === which ? null : c)), 1600);
    });
  };

  return (
    <section id="builders" className="scroll-mt-24 space-y-6">
      <div>
        <span className="inline-block rounded-full bg-leaf-soft px-3 py-1 text-xs font-bold text-leaf">
          Interactive Builders · নিজের উত্তর তৈরি করুন
        </span>
        <h2 className="mt-2 text-2xl sm:text-3xl">Answer Builders: আপনার নিজের তথ্য দিয়ে উত্তর বানান</h2>
        <p className="mt-1 text-base text-muted">
          বানানো গল্প নয়—আপনার আসল শিক্ষা, অভিজ্ঞতা ও ফলাফল বসিয়ে ৯০ সেকেন্ডের পরিষ্কার উত্তর তৈরি করুন।
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Intro Builder */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="text-xl font-bold">1. “Tell me about yourself” Builder</h3>
          <p className="mt-1 text-sm text-muted">Present → Past → Future (বর্তমান → অতীত → ভবিষ্যৎ)</p>
          <div className="mt-4 space-y-3">
            <div>
              <label htmlFor="b-present" className="label">Present · এখন আপনি কী করছেন</label>
              <input
                id="b-present"
                className="field"
                value={present}
                onChange={(e) => setPresent(e.target.value)}
                placeholder="e.g. I am a BBA Finance graduate from Dhaka University"
              />
            </div>
            <div>
              <label htmlFor="b-past" className="label">Past · প্রাসঙ্গিক একটি অভিজ্ঞতা বা প্রজেক্ট</label>
              <input
                id="b-past"
                className="field"
                value={past}
                onChange={(e) => setPast(e.target.value)}
                placeholder="e.g. During my internship at BRAC I prepared weekly Excel trackers"
              />
            </div>
            <div>
              <label htmlFor="b-future" className="label">Future · কেন এই পদটি চান</label>
              <input
                id="b-future"
                className="field"
                value={future}
                onChange={(e) => setFuture(e.target.value)}
                placeholder="e.g. I want to apply these skills as a Junior Analyst on your team"
              />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-paper p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-xs uppercase tracking-wide text-muted">
                Preview {introOut ? `· ${wordCount(introOut)} words (~${speakingSeconds(introOut)}s)` : ''}
              </strong>
              <button type="button" onClick={() => copy('intro', introOut)} disabled={!introOut} className="text-xs font-semibold text-leaf hover:underline disabled:opacity-40">
                {copied === 'intro' ? 'Copied!' : 'Copy answer'}
              </button>
            </div>
            <p className="mt-2 min-h-[3rem] text-ink">
              {introOut || 'উপরের ৩টি ঘর পূরণ করলে এখানে আপনার উত্তর তৈরি হবে।'}
            </p>
          </div>
        </div>

        {/* STAR Builder */}
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="text-xl font-bold">2. STAR Method Builder (Behavioural)</h3>
          <p className="mt-1 text-sm text-muted">Situation → Task → Action → Result</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="b-sit" className="label">Situation · পরিস্থিতি</label>
              <input id="b-sit" className="field" value={sit} onChange={(e) => setSit(e.target.value)} placeholder="e.g. Our team missed a client report deadline" />
            </div>
            <div>
              <label htmlFor="b-task" className="label">Task · আপনার দায়িত্ব</label>
              <input id="b-task" className="field" value={task} onChange={(e) => setTask(e.target.value)} placeholder="e.g. My task was to rebuild the tracker" />
            </div>
            <div>
              <label htmlFor="b-act" className="label">Action · আপনি কী করেছেন</label>
              <input id="b-act" className="field" value={act} onChange={(e) => setAct(e.target.value)} placeholder="e.g. I automated the sheet with VLOOKUP and daily check-ins" />
            </div>
            <div>
              <label htmlFor="b-res" className="label">Result · ফলাফল</label>
              <input id="b-res" className="field" value={res} onChange={(e) => setRes(e.target.value)} placeholder="e.g. We delivered every weekly report on time" />
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-line bg-paper p-3.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-xs uppercase tracking-wide text-muted">
                Preview {starOut ? `· ${wordCount(starOut)} words (~${speakingSeconds(starOut)}s)` : ''}
              </strong>
              <button type="button" onClick={() => copy('star', starOut)} disabled={!starOut} className="text-xs font-semibold text-leaf hover:underline disabled:opacity-40">
                {copied === 'star' ? 'Copied!' : 'Copy STAR'}
              </button>
            </div>
            <p className="mt-2 min-h-[3rem] text-ink">
              {starOut || 'Situation, Task, Action, Result লিখলে এখানে আপনার STAR উত্তর তৈরি হবে।'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
