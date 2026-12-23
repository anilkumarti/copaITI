'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { startQb, submitQb, toggleBookmark } from './actions';
import SeeIt from '@/components/SeeIt';

type Prefs = { mode: 'practice' | 'test'; count: string; negative: '0' | '0.25' };
const DEFAULT: Prefs = { mode: 'practice', count: '25', negative: '0' };
const KEY = 'qb-prefs';
const readPrefs = (): Prefs => {
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return DEFAULT; }
};

/** How tests start: kept on this device and used by every Start button on the page. */
export function QbPrefs() {
  const [p, setP] = useState<Prefs>(DEFAULT);
  useEffect(() => setP(readPrefs()), []);
  const set = (patch: Partial<Prefs>) => { const n = { ...p, ...patch }; setP(n); localStorage.setItem(KEY, JSON.stringify(n)); };
  return (
    <div className="card qb-prefs">
      <label>Mode
        <select className="input" value={p.mode} onChange={(e) => set({ mode: e.target.value as Prefs['mode'] })}>
          <option value="practice">Practice: answer shown each time</option>
          <option value="test">Test: answers at the end</option>
        </select>
      </label>
      <label>Questions
        <select className="input" value={p.count} onChange={(e) => set({ count: e.target.value })}>
          {['10', '25', '50', '100'].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label className="qb-neg">
        <input type="checkbox" checked={p.negative === '0.25'} onChange={(e) => set({ negative: e.target.checked ? '0.25' : '0' })} />
        <span>−0.25 for a wrong answer <small>Extra practice only: the MPESB exam has no negative marking.</small></span>
      </label>
    </div>
  );
}

export function StartForm({ fields, label, paper }: { fields: Record<string, string>; label: string; paper?: boolean }) {
  const [busy, setBusy] = useState(false);
  return (
    <form action={startQb} onSubmit={(e) => {
      const p = readPrefs();
      const f = e.currentTarget;
      (f.elements.namedItem('mode') as HTMLInputElement).value = p.mode;
      (f.elements.namedItem('count') as HTMLInputElement).value = paper ? '200' : p.count;
      (f.elements.namedItem('negative') as HTMLInputElement).value = p.negative;
      setBusy(true);
    }}>
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <input type="hidden" name="mode" defaultValue="practice" />
      <input type="hidden" name="count" defaultValue="25" />
      <input type="hidden" name="negative" defaultValue="0" />
      <button className="btn" disabled={busy}>{busy ? 'Starting…' : label}</button>
    </form>
  );
}

export function BookmarkButton({ itemKey, on }: { itemKey: string; on: boolean }) {
  const [v, setV] = useState(on);
  const [busy, go] = useTransition();
  return (
    <button type="button" className={`btn ghost qb-bm${v ? ' on' : ''}`} aria-pressed={v} disabled={busy} onClick={() => go(async () => setV(await toggleBookmark(itemKey, !v)))}>
      {v ? '★ Bookmarked' : '☆ Bookmark'}
    </button>
  );
}

export type PlayerQ = {
  key: string; tag: string; stem_en: string; stem_hi?: string; options: { key: string; en: string; hi?: string }[];
  correct?: string; explanation_en?: string; explanation_hi?: string; bookmarked: boolean;
};

export function Player({ attemptId, title, mode, negative, questions, lang: startLang }: { attemptId: string; title: string; mode: 'practice' | 'test'; negative: number; questions: PlayerQ[]; lang: 'en' | 'hi' | 'both' }) {
  const store = `qb-run-${attemptId}`;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [lang, setLang] = useState(startLang);
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState('');
  const [busy, go] = useTransition();
  const router = useRouter();

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem(store) ?? 'null'); if (s) { setAnswers(s.answers ?? {}); setMarked(s.marked ?? []); setI(s.i ?? 0); } } catch {}
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [store]);
  useEffect(() => { localStorage.setItem(store, JSON.stringify({ answers, marked, i })); }, [store, answers, marked, i]);

  const q = questions[i];
  const chosen = answers[q.key];
  const locked = mode === 'practice' && !!chosen;
  const answered = useMemo(() => questions.filter((x) => answers[x.key]).length, [questions, answers]);
  const secs = Math.floor((now - started) / 1000);
  const text = (en: string, hi?: string) => (lang === 'hi' && hi ? hi : en);

  const submit = () => {
    const left = questions.length - answered;
    if (left && !confirm(`${left} question${left === 1 ? '' : 's'} not answered. Submit anyway?`)) return;
    go(async () => {
      const r = await submitQb(attemptId, answers, marked, secs);
      if (!r.ok) { setErr(r.error); return; }
      localStorage.removeItem(store);
      router.refresh();
    });
  };

  return (
    <div className="qb-player">
      <div className="qb-player-head">
        <div><b>{title}</b><small>{mode === 'practice' ? 'Practice' : 'Test'}{negative ? ` · −${negative} for a wrong answer` : ' · no negative marking'} · {answered}/{questions.length} answered · {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</small></div>
        <div className="qb-seg" role="group" aria-label="Language">
          {(['en', 'hi', 'both'] as const).map((l) => <button key={l} type="button" className={lang === l ? 'active' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>{l === 'en' ? 'English' : l === 'hi' ? 'हिंदी' : 'Both'}</button>)}
        </div>
      </div>

      <div className="card qb-q">
        <span className="qb-pyq-tag">Previous year question · {q.tag}</span>
        <p className="qb-stem"><b>Q{i + 1}.</b> {text(q.stem_en, q.stem_hi)}</p>
        {lang === 'both' && q.stem_hi && <p className="qb-stem" lang="hi">{q.stem_hi}</p>}
        <div className="qb-choices" role="radiogroup" aria-label={`Question ${i + 1} options`}>
          {q.options.map((o) => {
            const state = locked ? (o.key === q.correct ? 'right' : o.key === chosen ? 'wrong' : '') : chosen === o.key ? 'chosen' : '';
            return (
              <button key={o.key} type="button" role="radio" aria-checked={chosen === o.key} className={`qb-choice ${state}`} disabled={locked}
                onClick={() => setAnswers((a) => ({ ...a, [q.key]: a[q.key] === o.key && mode === 'test' ? '' : o.key }))}>
                <b>{o.key}</b>
                <span>{text(o.en, o.hi) || '(see the original paper)'}{lang === 'both' && o.hi ? <small lang="hi">{o.hi}</small> : null}</span>
              </button>
            );
          })}
        </div>
        {locked && (
          <div className={`notice ${chosen === q.correct ? 'ok' : 'error'}`} role="status">
            {chosen === q.correct ? 'Correct.' : `Not quite. The answer is ${q.correct}.`}
            {(q.explanation_en || q.explanation_hi) && <p>{text(q.explanation_en ?? '', q.explanation_hi)}</p>}
            <SeeIt text={`${q.stem_en} ${q.options.find((o) => o.key === q.correct)?.en ?? ''} ${q.explanation_en ?? ''}`} newTab />
          </div>
        )}
        <div className="qb-q-actions">
          <button type="button" className={`btn ghost${marked.includes(q.key) ? ' on' : ''}`} aria-pressed={marked.includes(q.key)}
            onClick={() => setMarked((m) => (m.includes(q.key) ? m.filter((k) => k !== q.key) : [...m, q.key]))}>
            {marked.includes(q.key) ? '⚑ Marked for review' : '⚐ Mark for review'}
          </button>
          <BookmarkButton itemKey={q.key} on={q.bookmarked} />
        </div>
      </div>

      <div className="qb-nav">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>‹ Previous</button>
        {i < questions.length - 1 ? <button className="btn" onClick={() => setI(i + 1)}>Next ›</button> : <button className="btn" disabled={busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit'}</button>}
      </div>
      {err && <div className="notice error">{err}</div>}

      <details className="card qb-palette" open>
        <summary>Question palette</summary>
        <div className="qb-pal-grid">
          {questions.map((x, j) => (
            <button key={x.key} type="button" aria-label={`Question ${j + 1}${answers[x.key] ? ', answered' : ''}${marked.includes(x.key) ? ', marked' : ''}`}
              className={`${j === i ? 'cur ' : ''}${answers[x.key] ? 'ans ' : ''}${marked.includes(x.key) ? 'mark' : ''}`} onClick={() => setI(j)}>{j + 1}</button>
          ))}
        </div>
        <p className="muted qb-legend"><span className="ans" /> answered <span className="mark" /> marked for review <span /> not answered</p>
        <button className="btn secondary" disabled={busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit test'}</button>
      </details>
    </div>
  );
}
