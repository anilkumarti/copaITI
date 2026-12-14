'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { startAttempt } from '@/app/actions';
import { addStudyMinutes, markRevised, resetSyllabus, saveTopicNote, setSubtopicStatus, setTopicStatus, timerAction } from './actions';
import { fmtMin, IMPORTANCE_LABEL, pct, totals, VERIFY_MIN_ACCURACY, VERIFY_MIN_ATTEMPTED, type Status, type Syllabus, type SubjectView, type TopicView } from '@/lib/syllabus';
import Icon from '@/components/Icon';

type Filter = 'all' | 'not_started' | 'in_progress' | 'done' | 'revise' | 'high';
type Track = 'all' | 'trade' | 'non_trade';
const NEXT: Record<Status, Status> = { not_started: 'in_progress', in_progress: 'done', done: 'not_started' };
const STATUS_LABEL: Record<Status, string> = { not_started: 'Not started', in_progress: 'In progress', done: 'Done' };
const IMP_CLS = { high: 'bad', medium: 'warn', low: 'neutral' } as const;

function Bar({ value, tone = '' }: { value: number; tone?: string }) {
  return <div className={`bar ${tone}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${value}%` }} /></div>;
}

function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((now - Date.parse(since)) / 1000));
  return <b>{String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}</b>;
}

export default function SyllabusClient({ data }: { data: Syllabus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [track, setTrack] = useState<Track>('all');
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [openSubjects, setOpenSubjects] = useState<Set<string>>(new Set());
  const [openTopics, setOpenTopics] = useState<Set<string>>(new Set());
  const [confirmReset, setConfirmReset] = useState(false);
  const can = data.signedIn;

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (!res.ok) setError(res.error ?? 'Something went wrong');
      router.refresh();
    });

  const all = data.subjects;
  const tradeSubs = all.filter((s) => s.track === 'trade');
  const nonTradeSubs = all.filter((s) => s.track === 'non_trade');
  const T = totals(all);
  const Tt = totals(tradeSubs);
  const Tn = totals(nonTradeSubs);
  const daysLeft = data.targetDate ? Math.ceil((Date.parse(data.targetDate) - Date.now()) / 86400000) : null;
  const remainingMin = Math.max(0, T.estMin - T.doneMin);
  const perDay = daysLeft && daysLeft > 0 ? Math.ceil(remainingMin / daysLeft) : null;

  const highPending = all.flatMap((s) => s.topics.filter((t) => t.importance === 'high' && t.status !== 'done').map((t) => ({ s, t })));
  const revise = all.flatMap((s) => s.topics.filter((t) => t.reviseDue).map((t) => ({ s, t })));
  // Study next: pending topic of highest importance; practice-weak topics first, then syllabus order.
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const nextUp = all
    .flatMap((s) => s.topics.filter((t) => t.status !== 'done').map((t) => ({ s, t })))
    .sort((a, b) => rank[a.t.importance] - rank[b.t.importance] || (a.t.status === 'in_progress' ? -1 : 0) - (b.t.status === 'in_progress' ? -1 : 0) || (a.t.accuracy ?? 101) - (b.t.accuracy ?? 101))[0];

  const needle = q.trim().toLowerCase();
  const matchTopic = (t: TopicView, s: SubjectView) => {
    if (filter === 'not_started' && t.status !== 'not_started') return false;
    if (filter === 'in_progress' && t.status !== 'in_progress') return false;
    if (filter === 'done' && t.status !== 'done') return false;
    if (filter === 'revise' && !t.reviseDue) return false;
    if (filter === 'high' && !(t.importance === 'high' && t.status !== 'done')) return false;
    if (!needle) return true;
    return s.name.toLowerCase().includes(needle) || t.name.toLowerCase().includes(needle) || t.subtopics.some((x) => x.name.toLowerCase().includes(needle));
  };
  const visible = useMemo(
    () => all.filter((s) => track === 'all' || s.track === track).map((s) => ({ s, topics: s.topics.filter((t) => matchTopic(t, s)) })).filter((x) => x.topics.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [all, track, filter, needle],
  );
  const forceOpen = needle !== '' || filter !== 'all';
  const toggle = (set: Set<string>, id: string, fn: (s: Set<string>) => void) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id); else n.add(id);
    fn(n);
  };

  const topicBlock = (s: SubjectView, t: TopicView) => {
    const open = forceOpen || openTopics.has(t.id);
    return (
      <div className={`syl-topic ${t.status}`} key={t.id}>
        <div className="syl-topic-head">
          <button type="button" className="syl-expand" onClick={() => toggle(openTopics, t.id, setOpenTopics)} aria-expanded={open}>
            <span className="syl-caret">{open ? '▾' : '▸'}</span>
            <span className="syl-topic-name">{t.name}</span>
          </button>
          <div className="syl-chips">
            <span className={`badge ${IMP_CLS[t.importance]}`} title="Importance is our estimate">{IMPORTANCE_LABEL[t.importance]}</span>
            <span className="badge neutral">{fmtMin(t.estMin)}</span>
            {t.verified && <span className="badge ok" title={`At least ${VERIFY_MIN_ATTEMPTED} questions answered with ${VERIFY_MIN_ACCURACY}% or more correct`}>✓ Practice-verified · {t.accuracy}%</span>}
            {!t.verified && t.attempted > 0 && <span className="badge neutral" title={`Verified at ${VERIFY_MIN_ATTEMPTED}+ questions and ${VERIFY_MIN_ACCURACY}%+`}>Practised {t.attempted} q · {t.accuracy}%</span>}
            {t.reviseDue && <span className="badge warn">Revise now</span>}
            <button type="button" className={`syl-status ${t.status}`} disabled={!can || pending} onClick={() => run(() => setTopicStatus(t.id, NEXT[t.status]))} title="Tap to change: not started, in progress, done">
              {t.status === 'done' ? '✓ ' : ''}{STATUS_LABEL[t.status]}
            </button>
          </div>
        </div>
        {open && (
          <div className="syl-body">
            <ul className="syl-subs">
              {t.subtopics.map((x) => (
                <li key={x.id} className={x.status}>
                  <button type="button" className={`syl-check ${x.status}`} disabled={!can || pending} onClick={() => run(() => setSubtopicStatus(x.id, NEXT[x.status]))} aria-label={`${x.name}: ${STATUS_LABEL[x.status]}. Tap to change`}>
                    {x.status === 'done' ? '✓' : x.status === 'in_progress' ? '…' : ''}
                  </button>
                  <span className="syl-sub-name">{x.name}</span>
                  <span className={`badge ${IMP_CLS[x.importance]}`}>{IMPORTANCE_LABEL[x.importance]}</span>
                  <span className="muted syl-sub-min">{fmtMin(x.minutes)}</span>
                </li>
              ))}
            </ul>

            {can && (
              <div className="syl-tools">
                <div className="syl-time">
                  <span className="muted">Studied: <b>{fmtMin(t.loggedMin)}</b> of about {fmtMin(t.estMin)}</span>
                  {t.timerStartedAt ? (
                    <button type="button" className="btn" disabled={pending} onClick={() => run(() => timerAction(t.id, 'stop'))}>■ Stop <Elapsed since={t.timerStartedAt} /></button>
                  ) : (
                    <button type="button" className="btn secondary" disabled={pending} onClick={() => run(() => timerAction(t.id, 'start'))}>▶ Start timer</button>
                  )}
                  {[15, 30, 60].map((m) => (
                    <button key={m} type="button" className="btn secondary" disabled={pending} onClick={() => run(() => addStudyMinutes(t.id, m))}>+{m} min</button>
                  ))}
                </div>
                <NoteBox key={t.id + t.note} topic={t} onSave={(v) => run(() => saveTopicNote(t.id, v))} pending={pending} />
                {t.nextReviseAt && (
                  <div className="syl-revise">
                    <Icon name="repeat" size={15} /> {t.reviseDue ? 'Time to revise this topic.' : `Next revision: ${new Date(t.nextReviseAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`}
                    {t.reviseDue && <button type="button" className="btn secondary" disabled={pending} onClick={() => run(() => markRevised(t.id))}>Mark revised</button>}
                  </div>
                )}
              </div>
            )}

            <div className="syl-links">
              {t.questionCount > 0 && (
                <form action={startAttempt}>
                  <input type="hidden" name="track" value={s.track} />
                  <input type="hidden" name="subject_id" value={s.id} />
                  <input type="hidden" name="topic_id" value={t.id} />
                  <input type="hidden" name="mode" value="practice" />
                  <input type="hidden" name="count" value={Math.min(20, t.questionCount)} />
                  <button className="btn secondary" type="submit">Practice test · {Math.min(20, t.questionCount)} questions</button>
                </form>
              )}
              <Link className="btn secondary" href={`/notes/topic/${t.id}`}>Notes{t.noteCount > 0 ? ` (${t.noteCount})` : ''}</Link>
            </div>
          </div>
        )}
      </div>
    );
  };

  const subjectBlock = (s: SubjectView, topics: TopicView[]) => {
    const all = totals([s]);
    const open = forceOpen || openSubjects.has(s.id);
    const p = pct(all.subsDone, all.subs);
    return (
      <section className="card syl-subject" key={s.id}>
        <button type="button" className="syl-subject-head" onClick={() => toggle(openSubjects, s.id, setOpenSubjects)} aria-expanded={open}>
          <span className="syl-caret">{open ? '▾' : '▸'}</span>
          <span className="syl-subject-name">{s.name}</span>
          <span className={`badge ${IMP_CLS[s.importance]}`}>{IMPORTANCE_LABEL[s.importance]}</span>
          <span className="muted syl-subject-meta">{all.done}/{all.topics} topics · {fmtMin(all.estMin)}</span>
          <span className="syl-pct">{p}%</span>
        </button>
        <Bar value={p} tone={p === 100 ? 'good' : ''} />
        {open && <div className="syl-topics">{topics.map((t) => topicBlock(s, t))}</div>}
      </section>
    );
  };

  const trackBar = (label: string, t: ReturnType<typeof totals>) => (
    <div className="syl-track">
      <div className="syl-track-top"><b>{label}</b><span>{pct(t.subsDone, t.subs)}%</span></div>
      <Bar value={pct(t.subsDone, t.subs)} />
      <div className="muted">{t.done} of {t.topics} topics done</div>
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Syllabus</h1>
          <div className="sub">Track what you have studied, topic by topic.</div>
        </div>
      </div>

      {data.anyEstimated && (
        <div className="notice info">
          <b>Estimated by us – not official.</b> The subtopics, importance levels and study times here are our own draft built from the topics in this app. They are not the official MPESB syllabus. Always check the official notification.
        </div>
      )}
      {!can && <div className="notice info"><Link href="/signup">Sign up free</Link> to tick off topics, log study time and add notes. Your progress is saved to your account.</div>}
      {error && <div className="notice error">{error}</div>}

      <div className="grid syl-summary">
        <div className="card stat"><div className="label">Overall</div><div className="value">{pct(T.subsDone, T.subs)}%</div><Bar value={pct(T.subsDone, T.subs)} /></div>
        <div className="card stat"><div className="label">Topics done</div><div className="value">{T.done} <span className="muted" style={{ fontSize: '1rem' }}>/ {T.topics}</span></div><div className="muted">{T.topics - T.done} remaining · {T.inProgress} in progress</div></div>
        <div className="card stat"><div className="label">Study time</div><div className="value">{fmtMin(T.doneMin)} <span className="muted" style={{ fontSize: '1rem' }}>/ {fmtMin(T.estMin)}</span></div><div className="muted">Logged by you: {fmtMin(T.loggedMin)}</div></div>
        <div className="card stat"><div className="label">Daily target</div>
          {perDay ? (<><div className="value">{fmtMin(perDay)}</div><div className="muted">a day for {daysLeft} days to finish</div></>) : daysLeft !== null && daysLeft <= 0 ? (<div className="muted">Exam date has passed. <Link href="/profile">Update it</Link></div>) : (<div className="muted"><Link href="/profile">Add your exam date</Link> to get a daily target.</div>)}
        </div>
      </div>

      <div className="card syl-tracks">
        {trackBar('Trade (COPA)', Tt)}
        {trackBar('Non-trade', Tn)}
      </div>

      {(nextUp || revise.length > 0 || highPending.length > 0) && (
        <div className="grid syl-focus">
          {nextUp && (
            <div className="card">
              <div className="label muted">Study this next</div>
              <div className="syl-next-name">{nextUp.t.name}</div>
              <div className="muted">{nextUp.s.name} · {IMPORTANCE_LABEL[nextUp.t.importance]} importance · {fmtMin(nextUp.t.estMin - nextUp.t.doneMin)} left</div>
              <button type="button" className="btn" style={{ marginTop: 10 }} onClick={() => { setOpenSubjects(new Set([...openSubjects, nextUp.s.id])); setOpenTopics(new Set([...openTopics, nextUp.t.id])); setTrack('all'); setFilter('all'); setQ(''); }}>Open topic</button>
            </div>
          )}
          {revise.length > 0 && (
            <div className="card">
              <div className="label muted">Revise now ({revise.length})</div>
              <ul className="syl-list">{revise.slice(0, 5).map(({ s, t }) => <li key={t.id}>{t.name} <span className="muted">· {s.name}</span></li>)}</ul>
            </div>
          )}
          {highPending.length > 0 && (
            <div className="card">
              <div className="label muted">High priority, still pending ({highPending.length})</div>
              <ul className="syl-list">{highPending.slice(0, 5).map(({ s, t }) => <li key={t.id}>{t.name} <span className="muted">· {s.name}</span></li>)}</ul>
              {highPending.length > 5 && <button type="button" className="btn secondary" onClick={() => { setFilter('high'); setTrack('all'); }}>Show all</button>}
            </div>
          )}
        </div>
      )}

      <div className="syl-controls">
        <div className="syl-tabs" role="tablist">
          {([['all', 'All'], ['trade', 'Trade'], ['non_trade', 'Non-trade']] as [Track, string][]).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={track === k} className={track === k ? 'on' : ''} onClick={() => setTrack(k)}>{l}</button>
          ))}
        </div>
        <input type="search" placeholder="Search subjects and topics" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the syllabus" />
        <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Filter topics">
          <option value="all">All topics</option>
          <option value="not_started">Pending (not started)</option>
          <option value="in_progress">In progress</option>
          <option value="done">Completed</option>
          <option value="revise">Revise now</option>
          <option value="high">High priority pending</option>
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="card"><div className="empty">Nothing matches. Try a different search or filter.</div></div>
      ) : (
        visible.map(({ s, topics }) => subjectBlock(s, topics))
      )}

      {can && (
        <div className="card syl-reset">
          {confirmReset ? (
            <>
              <b>Reset all your syllabus progress?</b>
              <div className="muted">This clears every tick, note and logged study time. It cannot be undone. Your test results are not affected.</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button type="button" className="btn danger" disabled={pending} onClick={() => { setConfirmReset(false); run(() => resetSyllabus()); }}>Yes, reset everything</button>
                <button type="button" className="btn secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
              </div>
            </>
          ) : (
            <button type="button" className="btn secondary" onClick={() => setConfirmReset(true)}>Reset my syllabus progress</button>
          )}
        </div>
      )}
    </>
  );
}

function NoteBox({ topic, onSave, pending }: { topic: TopicView; onSave: (v: string) => void; pending: boolean }) {
  const [v, setV] = useState(topic.note);
  return (
    <div className="syl-note">
      <label className="field">
        My note (private)
        <textarea rows={2} maxLength={500} value={v} onChange={(e) => setV(e.target.value)} placeholder="A reminder, a weak area, a trick to remember…" />
      </label>
      {v !== topic.note && <button type="button" className="btn secondary" disabled={pending} onClick={() => onSave(v)}>Save note</button>}
    </div>
  );
}
