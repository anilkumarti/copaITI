'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Modal from '@/components/Modal';
import Icon from '@/components/Icon';
import { approvedHindi, Bi, biText, type Lang } from '@/lib/lang';
import { browserClient } from '@/lib/supabase/lazy';
import { dueToOpen, nextOpen, PACE_SECONDS, setSummary, whyPicked, type Every } from '@/lib/quickSet';
import { hasDevanagari, prepareForSpeech, splitChunks, voiceScore } from '@/lib/speech';
import { buildImprovePrompt, chatGptUrl } from '@/lib/aiImprove';

type Question = {
  pos: number;
  vid: string;
  stem_en: string;
  stem_hi: string | null;
  hi_status: string;
  options: { key: string; en: string; hi?: string | null }[];
  topic_id: string;
  topic_en: string;
  topic_hi: string | null;
  picked: string | null;
  correct_key: string | null;
  explanation_en: string | null;
  explanation_hi: string | null;
  mistake: boolean;
  seen: boolean;
  topic_pct: number | null;
};
type TopicChip = { id: string; name: string; name_hi: string | null; mistakes: number; pct: number | null };
type QuickSetData = { attempt: string; size: number; topic: string | null; topic_name: string | null; questions: Question[]; topics: TopicChip[] };
type Result = { correct: number; incorrect: number; unattempted: number };

// The header button, topic pages and phone reminders open the set through this event (detail.topic: one topic only).
export const OPEN_QUICK_SET = 'copa:quick-set';
export const QUICK_SET_CHANGED = 'copa:quick-set-changed';
export const openQuickSet = (topic?: string) => window.dispatchEvent(new CustomEvent(OPEN_QUICK_SET, { detail: { topic } }));

// Pages where opening the app means the student came to do something else.
const HIDE = ['/test/', '/result/', '/login', '/signup', '/forgot-password', '/reset-password', '/admin', '/auth', '/offline'];
const PACE_KEY = 'copa:qs:pace';
const LANG_KEY = 'copa:qs:lang';

// Reads the question (and, once answered, the answer and explanation) with the browser's own free voices.
function speak(text: string, onEnd: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const lang = hasDevanagari(text) ? 'hi' : 'en';
  const voice = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)).sort((a, b) => voiceScore(b) - voiceScore(a))[0];
  const chunks = splitChunks(prepareForSpeech(text));
  if (!chunks.length) return false;
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c);
    u.lang = voice?.lang ?? (lang === 'hi' ? 'hi-IN' : 'en-IN');
    if (voice) u.voice = voice;
    if (i === chunks.length - 1) { u.onend = onEnd; u.onerror = onEnd; }
    synth.speak(u);
  });
  return true;
}

// A short set of questions from the topics being studied now, mistakes first. Each answer is saved and shown at once;
// the last one marks the set and offers the next. Closing keeps the set, so it continues where it was left.
export default function QuickSet({ userId, language, auto, every = 'visit' }: { userId: string; language: Lang; auto: boolean; every?: Every }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [set, setSet] = useState<QuickSetData | null>(null);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [looking, setLooking] = useState(false); // looking back at a question after the set is marked
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>(language);
  const [pace, setPace] = useState(false);
  const [left, setLeft] = useState(PACE_SECONDS);
  const [speaking, setSpeaking] = useState(false);
  const [picking, setPicking] = useState<string | null>(null); // the option just tapped, shown at once while it is saved
  const answered = useRef(false);
  const body = useRef<HTMLDivElement>(null);
  const hidden = HIDE.some((p) => pathname.startsWith(p));

  useEffect(() => {
    try {
      setPace(window.localStorage.getItem(PACE_KEY) === '1');
      const l = window.localStorage.getItem(LANG_KEY);
      if (l === 'en' || l === 'hi' || l === 'both') setLang(l);
    } catch { /* storage may be blocked */ }
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const take = useCallback((d: QuickSetData) => {
    setSet(d);
    setResult(null);
    setLooking(false);
    const first = d.questions.findIndex((q) => !q.correct_key);
    setAt(first < 0 ? 0 : first);
    body.current?.focus();
  }, []);

  const load = useCallback(async (fresh: boolean, topic?: string | null) => {
    setBusy(true);
    setError(null);
    stopSpeaking();
    const { data, error: failed } = await (await browserClient()).rpc('quick_set', { p_new: fresh, p_topic: topic ?? null });
    setBusy(false);
    if (failed || !data) {
      setError(failed?.message?.startsWith('Not enough') ? failed.message : 'Could not load questions. Check your connection and try again.');
      return;
    }
    take(data as QuickSetData);
  }, [take]);

  const retry = async () => {
    if (!set) return;
    setBusy(true);
    setError(null);
    const { data, error: failed } = await (await browserClient()).rpc('quick_retry', { p_attempt: set.attempt });
    setBusy(false);
    if (failed || !data) {
      setError(failed?.message === 'Nothing to try again.' ? 'Nothing to try again: every answer was right.' : 'Could not start. Check your connection and try again.');
      return;
    }
    take(data as QuickSetData);
  };

  const show = useCallback((topic?: string) => {
    setOpen(true);
    if (topic) {
      if (set?.topic !== topic || result) void load(true, topic);
    } else if (!set) void load(false);
  }, [set, result, load]);

  useEffect(() => {
    const onOpen = (e: Event) => show((e as CustomEvent<{ topic?: string }>).detail?.topic);
    window.addEventListener(OPEN_QUICK_SET, onOpen);
    return () => window.removeEventListener(OPEN_QUICK_SET, onOpen);
  }, [show]);

  // Opens by itself when the app is opened (as often as the profile says), not on test or sign-in pages.
  // A phone reminder links to ?quickset=1, which always opens it.
  const decided = useRef(false);
  useEffect(() => {
    if (decided.current || hidden) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('quickset') === '1') {
      decided.current = true;
      url.searchParams.delete('quickset');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      show();
      return;
    }
    if (!auto) return;
    decided.current = true;
    const key = `copa:quickset:${userId}`;
    try {
      const store = every === 'visit' ? window.sessionStorage : window.localStorage;
      if (!dueToOpen(every, store.getItem(key), Date.now())) return;
      store.setItem(key, String(Date.now()));
    } catch { /* storage may be blocked: open anyway */ }
    show();
  }, [auto, every, hidden, userId, show]);

  const close = () => {
    stopSpeaking();
    setOpen(false);
    if (answered.current) {
      router.refresh(); // Home and Revise show the new answers
      window.dispatchEvent(new Event(QUICK_SET_CHANGED));
    }
    answered.current = false;
  };

  const q = set?.questions[at];

  const choose = useCallback(async (key: string) => {
    if (!set || !q || busy || q.correct_key) return;
    setPicking(key || null);
    setBusy(true);
    setError(null);
    const { data, error: failed } = await (await browserClient()).rpc('quick_answer', { p_attempt: set.attempt, p_vid: q.vid, p_key: key });
    setBusy(false);
    setPicking(null);
    if (failed || !data) {
      setError(failed?.message === 'This set is already finished' ? 'This set was finished on another screen. Start the next set.' : 'Could not save your answer. Check your connection and tap again.');
      return;
    }
    answered.current = true;
    const a = data as { picked: string | null; correct_key: string; explanation_en: string | null; explanation_hi: string | null; result: Result | null };
    setSet((s) => s && { ...s, questions: s.questions.map((x) => (x.vid === q.vid ? { ...x, picked: a.picked, correct_key: a.correct_key, explanation_en: a.explanation_en, explanation_hi: a.explanation_hi } : x)) });
    if (a.result) setResult(a.result);
  }, [set, q, busy]);

  const goNext = useCallback(() => {
    if (!set) return;
    stopSpeaking();
    const j = nextOpen(set.questions, at);
    if (j >= 0) setAt(j);
    body.current?.focus();
  }, [set, at]);

  useEffect(() => {
    if (q?.correct_key) body.current?.querySelector('.dp-feedback')?.scrollIntoView({ block: 'nearest' });
  }, [q?.correct_key]);

  // Exam pace: 72 seconds a question, as in the real paper (100 questions in 2 hours). Time up saves it as not answered.
  const timing = open && pace && !!q && !q.correct_key && !result;
  useEffect(() => {
    if (!timing) return;
    setLeft(PACE_SECONDS);
    const started = Date.now();
    const id = window.setInterval(() => setLeft(Math.max(0, PACE_SECONDS - Math.floor((Date.now() - started) / 1000))), 250);
    return () => window.clearInterval(id);
  }, [timing, q?.vid]);
  useEffect(() => {
    if (timing && left === 0) void choose('');
  }, [timing, left, choose]);

  // Keys: A–D or 1–4 pick an option, Enter goes to the next question.
  useEffect(() => {
    if (!open || !q || (result && !looking)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      if (e.key === 'Enter') {
        if (t?.tagName === 'BUTTON' || t?.tagName === 'A') return; // the focused control handles Enter itself
        if (q.correct_key && !result) { e.preventDefault(); goNext(); }
        return;
      }
      const k = e.key.toUpperCase();
      const byNumber = /^[1-9]$/.test(k) ? q.options[Number(k) - 1]?.key : undefined;
      const key = byNumber ?? q.options.find((o) => o.key.toUpperCase() === k)?.key;
      if (key && !q.correct_key) { e.preventDefault(); void choose(key); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, q, result, looking, choose, goNext]);

  useEffect(() => stopSpeaking, []);
  useEffect(() => { stopSpeaking(); }, [q?.vid]);

  if (!open || hidden) return null;

  const total = set?.questions.length ?? 0;
  const done = set?.questions.filter((x) => x.correct_key).length ?? 0;
  const hi = q ? approvedHindi(q) : null;
  const summary = set && result ? setSummary(set.questions) : null;
  const missed = summary ? summary.total - summary.right : 0;

  const togglePace = () => {
    const next = !pace;
    setPace(next);
    try { window.localStorage.setItem(PACE_KEY, next ? '1' : '0'); } catch { /* ignore */ }
  };
  const chooseLang = (l: Lang) => {
    setLang(l);
    try { window.localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ }
  };
  const listen = () => {
    if (!q) return;
    if (speaking) { stopSpeaking(); return; }
    const inHindi = lang === 'hi' && hi;
    const stem = inHindi ? hi.stem : q.stem_en;
    const opts = q.options.map((o) => `${o.key}. ${(inHindi && hi.options[o.key]) || o.en}.`).join(' ');
    let text = `${stem} ${opts}`;
    if (q.correct_key) {
      const ex = inHindi && q.explanation_hi ? q.explanation_hi : q.explanation_en;
      text += ` ${inHindi ? 'सही उत्तर' : 'The answer is'} ${q.correct_key}. ${ex ?? ''}`;
    }
    if (speak(text, () => setSpeaking(false))) setSpeaking(true);
  };

  let footer;
  if (result && looking) {
    footer = <button type="button" className="btn secondary" onClick={() => setLooking(false)}>Back to your score</button>;
  } else if (result) {
    footer = (
      <>
        {missed > 0 && <button type="button" className="btn secondary" onClick={retry} disabled={busy}>Try the {missed} you missed again</button>}
        <button type="button" className="btn" onClick={() => load(true, set?.topic)} disabled={busy}>{busy ? 'Loading…' : `Next ${set?.size ?? 15} questions`}</button>
      </>
    );
  } else if (q?.correct_key) {
    footer = <button type="button" className="btn" onClick={goNext}>Next question <kbd className="qs-kbd">Enter</kbd></button>;
  } else if (q) {
    footer = <button type="button" className="btn secondary" onClick={goNext} disabled={busy || total - done < 2}>Skip for now</button>;
  } else if (error) {
    footer = <button type="button" className="btn" onClick={() => load(false)} disabled={busy}>Try again</button>;
  }

  const chips: TopicChip[] = set ? [...set.topics] : [];
  if (set?.topic && !chips.some((c) => c.id === set.topic)) chips.unshift({ id: set.topic, name: set.topic_name ?? 'This topic', name_hi: null, mistakes: 0, pct: null });

  const why = q ? whyPicked(q) : null;

  return (
    <Modal open onClose={close} className="dp-blur qs-modal" title={<><Icon name="bolt" size={18} /> Quick set</>} footer={footer}>
      <div ref={body} tabIndex={-1} className="dp qs" aria-busy={busy}>
        {!set && busy && <p className="muted">Picking questions from your topics…</p>}

        {set && chips.length > 0 && (
          <div className="qs-chips" role="group" aria-label="Questions from">
            <button type="button" className={`qs-chip${!set.topic ? ' on' : ''}`} aria-pressed={!set.topic} disabled={busy} onClick={() => set.topic && load(true, null)}>
              All my topics
            </button>
            {chips.map((c) => (
              <button key={c.id} type="button" className={`qs-chip${set.topic === c.id ? ' on' : ''}`} aria-pressed={set.topic === c.id} disabled={busy}
                onClick={() => set.topic !== c.id && load(true, c.id)}>
                {biText(c.name, c.name_hi, lang === 'both' ? 'en' : lang)}
                {c.mistakes > 0 && <span className="qs-chip-n" aria-label={`${c.mistakes} mistakes`}>{c.mistakes}</span>}
              </button>
            ))}
          </div>
        )}

        {set && (
          <div className="qs-bar">
            <div className="qs-dots" aria-label={`${done} of ${total} answered`}>
              {set.questions.map((x, i) => (
                <button
                  key={x.vid}
                  type="button"
                  className={`qs-dot${x.correct_key ? (x.picked === x.correct_key ? ' right' : ' wrong') : ''}${i === at && (!result || looking) ? ' now' : ''}`}
                  onClick={() => { stopSpeaking(); setAt(i); setLooking(!!result); }}
                  aria-label={`Question ${i + 1}${x.correct_key ? (x.picked === x.correct_key ? ', right' : ', wrong') : ''}`}
                />
              ))}
            </div>
            <div className="qs-tools">
              <div className="qs-lang" role="group" aria-label="Language">
                {(['en', 'hi', 'both'] as Lang[]).map((l) => (
                  <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? 'on' : ''} onClick={() => chooseLang(l)}>
                    {l === 'en' ? 'EN' : l === 'hi' ? 'हिं' : 'Both'}
                  </button>
                ))}
              </div>
              <button type="button" className={`qs-tool${pace ? ' on' : ''}`} aria-pressed={pace} onClick={togglePace} title="72 seconds a question, as in the exam">
                Exam pace
              </button>
            </div>
          </div>
        )}

        {result && set && summary && !looking ? (
          <div className="qs-result" role="status">
            <p className="qs-score"><b>{result.correct}</b> of {total} right</p>
            {summary.fixed > 0 && <p className="qs-fixed">{summary.fixed} old {summary.fixed === 1 ? 'mistake' : 'mistakes'} fixed</p>}
            {summary.topics.some((t) => t.right < t.total) && <p className="qs-next">Read next</p>}
            <ul className="qs-topics">
              {summary.topics.filter((t) => t.right < t.total).slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link href={`/learn/${t.id}`} onClick={close}>{biText(t.name, t.name_hi, lang === 'both' ? 'en' : lang)}</Link>
                  <span className={t.right === t.total ? 'ok' : t.right * 2 < t.total ? 'low' : ''}>{t.right}/{t.total}</span>
                </li>
              ))}
            </ul>
            {summary.topics.filter((t) => t.right === t.total).length > 0 && (
              <p className="qs-allright">All right in {summary.topics.filter((t) => t.right === t.total).length} other {summary.topics.filter((t) => t.right === t.total).length === 1 ? 'topic' : 'topics'}</p>
            )}
            <p className="muted">
              {missed === 0 ? 'Every one right. The next set brings new questions from your topics.' : 'Tap a topic to read its note. Missed questions also come back in revision until you get them right.'}
            </p>
            <ImproveWithAi set={set} lang={lang} fixed={summary.fixed} />
            <Link href={`/result/${set.attempt}`} onClick={close}>See all answers</Link>
          </div>
        ) : q ? (
          <>
            <p className="dp-meta">
              <b>Question {at + 1} of {total}</b>
              <span>{biText(q.topic_en, q.topic_hi, lang === 'both' ? 'en' : lang)}</span>
              {why && <span className={`qs-why ${why.kind}`} title={why.title}>{why.label}</span>}
              <span className="qs-meta-tools">
              {timing && <span className={`qs-timer${left <= 10 ? ' low' : ''}`} role="timer" aria-label={`${left} seconds left`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}
              <button type="button" className={`qs-listen${speaking ? ' on' : ''}`} onClick={listen} aria-pressed={speaking} aria-label={speaking ? 'Stop reading' : 'Read aloud'} title={speaking ? 'Stop reading' : 'Read aloud'}>
                <Icon name={speaking ? 'stop' : 'speaker'} size={15} />
              </button>
              </span>
            </p>
            {lang !== 'en' && !hi && <p className="qs-nohi">इस प्रश्न का हिंदी अनुवाद अभी तैयार नहीं है। Hindi is not ready for this question yet.</p>}
            <div className="dp-stem" id="qs-stem"><Bi en={q.stem_en} hi={hi?.stem} lang={lang} /></div>
            <div role="group" aria-labelledby="qs-stem" className={`dp-options${picking && !q.correct_key ? ' qs-waiting' : ''}`} aria-busy={!!picking}>
              {q.options.map((o) => {
                const state = q.correct_key ? (o.key === q.correct_key ? 'right' : o.key === q.picked ? 'wrong' : '') : picking === o.key ? 'picking' : '';
                return (
                  <button key={o.key} type="button" className={`dp-opt ${state}`} disabled={busy || !!q.correct_key} aria-pressed={picking === o.key || q.picked === o.key} onClick={() => choose(o.key)}>
                    <b>{o.key}</b>
                    <span><Bi en={o.en} hi={hi?.options[o.key]} lang={lang} /></span>
                    {state === 'picking' && <i className="qs-checking"><span aria-hidden="true" />Checking</i>}
                    {state === 'right' && <i>Correct</i>}
                    {state === 'wrong' && <i>Your answer</i>}
                  </button>
                );
              })}
            </div>
            <div role="status">
              {q.correct_key && (
                <div className={`dp-feedback ${q.picked === q.correct_key ? 'right' : 'wrong'}`}>
                  <b>{q.picked === q.correct_key ? 'Correct' : q.picked ? `Not quite. The answer is ${q.correct_key}` : `Time ran out. The answer is ${q.correct_key}`}</b>
                  {q.explanation_en && <p><Bi en={q.explanation_en} hi={hi ? q.explanation_hi : null} lang={lang} /></p>}
                </div>
              )}
            </div>
            {!q.correct_key && <p className="qs-keys muted">Keys: A–D to answer, Enter for the next question</p>}
          </>
        ) : null}
        {error && <p className="error" role="alert">{error}</p>}
      </div>
    </Modal>
  );
}

// "Improve with AI": opens ChatGPT with a prompt built from this set's own questions and answers.
// A prompt too long for a link is copied in full instead, and ChatGPT opens empty for pasting.
function ImproveWithAi({ set, lang, fixed }: { set: QuickSetData; lang: Lang; fixed: number }) {
  const [note, setNote] = useState<'copied' | 'manual' | null>(null);
  const prompt = useMemoPrompt(set, lang, fixed);
  const url = chatGptUrl(prompt);
  const copyAndOpen = async () => {
    window.open('https://chatgpt.com/', '_blank', 'noopener');
    try {
      await navigator.clipboard.writeText(prompt);
      setNote('copied');
    } catch {
      setNote('manual');
    }
  };
  return (
    <div className="qs-ai">
      {url ? (
        <a className="qs-ai-btn" href={url} target="_blank" rel="noopener noreferrer">
          <Icon name="sparkle" size={18} /> Improve with AI
        </a>
      ) : (
        <button type="button" className="qs-ai-btn" onClick={copyAndOpen}>
          <Icon name="sparkle" size={18} /> Improve with AI
        </button>
      )}
      <p className="qs-ai-sub">Opens ChatGPT with the questions you missed in this set, your answers and the right ones, ready to explain.</p>
      {note === 'copied' && <p className="qs-ai-note" role="status">Your full prompt is copied. In ChatGPT, paste it into the message box (Ctrl+V or Cmd+V, or long-press and Paste on a phone) and send.</p>}
      {note === 'manual' && (
        <div className="qs-ai-note" role="status">
          <p>Copy this prompt and paste it into ChatGPT:</p>
          <textarea readOnly value={prompt} rows={6} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </div>
  );
}

function useMemoPrompt(set: QuickSetData, lang: Lang, fixed: number) {
  return useMemo(() => buildImprovePrompt({
    title: set.topic_name ? `Quick set on ${set.topic_name}` : 'Quick set from my current topics',
    fixedOldMistakes: fixed,
    questions: set.questions.map((q) => {
      const hi = lang !== 'en' ? approvedHindi(q) : null;
      return {
        topic: q.topic_en,
        stem: q.stem_en,
        stemHi: hi?.stem ?? null,
        options: q.options.map((o) => ({ key: o.key, text: o.en, textHi: hi?.options[o.key] ?? null })),
        picked: q.picked,
        correct: q.correct_key ?? '',
        explanation: q.explanation_en,
        wrongBefore: q.mistake,
      };
    }),
  }), [set, lang, fixed]);
}

// The header button, for every signed-in student, with the number of old mistakes waiting.
export function QuickSetButton() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const { data } = await (await browserClient()).rpc('quick_badge');
      if (alive && typeof data === 'number') setCount(data);
    };
    void refresh();
    window.addEventListener(QUICK_SET_CHANGED, refresh);
    return () => { alive = false; window.removeEventListener(QUICK_SET_CHANGED, refresh); };
  }, []);
  const label = count ? `Quick set: ${count} old ${count === 1 ? 'mistake' : 'mistakes'} waiting` : 'Quick set of questions';
  return (
    <button type="button" className="streak-badge qs-btn" onClick={() => openQuickSet()} aria-label={label} title={label}>
      <Icon name="bolt" size={16} />
      {!!count && <span className="qs-count">{count > 99 ? '99+' : count}</span>}
    </button>
  );
}

// "Quick set on this topic" on a topic page.
export function TopicQuickSetButton({ topicId }: { topicId: string }) {
  return (
    <button type="button" className="btn secondary" onClick={() => openQuickSet(topicId)}>
      <Icon name="bolt" size={16} /> Quick set on this topic
    </button>
  );
}
