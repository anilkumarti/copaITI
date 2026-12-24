'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { startAttempt } from '@/app/actions';
import { markRevised, resetSyllabus, saveTopicNote, setSubtopicStatus, setTopicStatus } from './actions';
import { groupProgress, IMPORTANCE_LABEL, practiceOf, studyNext, VERIFY_MIN_ACCURACY, VERIFY_MIN_ATTEMPTED, WEAK_BELOW, type Importance, type Syllabus, type SubjectView, type TopicView } from '@/lib/syllabus';
import Icon from '@/components/Icon';
import WeightBadge, { WeightNote } from '@/components/WeightBadge';

type Filter = 'all' | 'pending' | 'done' | 'high' | 'revise' | 'proven' | 'recheck' | 'unpractised';
type Track = 'all' | 'trade' | 'non_trade';
const IMP_CLS: Record<Importance, string> = { high: 'bad', medium: 'warn', low: 'neutral' };

function Bar({ value, tone = '', label }: { value: number; tone?: string; label: string }) {
  return <div className={`bar ${tone}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${value}%` }} /></div>;
}

function ImpBadge({ level, why }: { level: Importance; why: string }) {
  return <span className={`badge ${IMP_CLS[level]}`} title={why}>{IMPORTANCE_LABEL[level]} importance</span>;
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
  const trade = groupProgress(all.filter((s) => s.track === 'trade'));
  const general = groupProgress(all.filter((s) => s.track === 'non_trade'));

  const needle = q.trim().toLowerCase();
  const matchTopic = (t: TopicView, s: SubjectView) => {
    if (filter === 'pending' && t.status === 'done') return false;
    if (filter === 'done' && t.status !== 'done') return false;
    if (filter === 'high' && !(t.importance === 'high' && t.status !== 'done')) return false;
    if (filter === 'revise' && !t.reviseDue) return false;
    if (filter === 'proven' && !(t.verified && t.status !== 'done')) return false;
    if (filter === 'recheck' && !t.tickedButWeak) return false;
    if (filter === 'unpractised' && t.attempted > 0) return false;
    if (!needle) return true;
    return s.name.toLowerCase().includes(needle) || t.name.toLowerCase().includes(needle) || t.desc.toLowerCase().includes(needle) || t.subtopics.some((x) => x.name.toLowerCase().includes(needle));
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

  const topicRow = (s: SubjectView, t: TopicView) => {
    const open = openTopics.has(t.id);
    const ticked = t.subtopics.filter((x) => x.status === 'done').length;
    const noList = t.subtopics.length === 0;
    return (
      <div className={`syl-topic ${t.status}${t.importance === 'high' && t.status !== 'done' ? ' hi' : ''}`} key={t.id} id={`topic-${t.id}`}>
        <div className="syl-row">
          <input
            type="checkbox" className="syl-tick" checked={t.status === 'done'} disabled={!can || pending || noList}
            onChange={(e) => run(() => setTopicStatus(t.id, e.target.checked ? 'done' : 'not_started'))}
            aria-label={`${t.name}: ${t.status === 'done' ? 'completed. Untick to study it again' : 'mark as completed'}`}
            title={noList ? 'This topic has no checklist yet' : undefined}
          />
          <div className="syl-row-main">
            <button type="button" className="syl-topic-name" onClick={() => toggle(openTopics, t.id, setOpenTopics)} aria-expanded={open}>
              {t.name} <span className="syl-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>
            </button>
            {t.desc && <div className="syl-desc">{t.desc}</div>}
            <div className="syl-chips">
              {!s.optional && <ImpBadge level={t.importance} why={t.importanceWhy} />}
              <WeightBadge w={t.weight} />
              {t.status === 'in_progress' && <span className="badge neutral">{ticked}/{t.subtopics.length} concepts</span>}
              {t.reviseDue && <span className="badge warn">Revise now</span>}
              {can && <PracticeChip t={t} />}
            </div>
            {can && t.verified && t.status !== 'done' && !noList && (
              <div className="syl-hint good">
                Your practice shows you know this ({t.accuracy}% right in {t.attempted} answers).
                <button type="button" className="syl-link" disabled={pending} onClick={() => run(() => setTopicStatus(t.id, 'done'))}>Tick it as done</button>
              </div>
            )}
            {can && t.tickedButWeak && (
              <div className="syl-hint bad">Ticked as done, but only {t.accuracy}% right in {t.attempted} answers. Worth another look before the exam.</div>
            )}
          </div>
        </div>
        {open && (
          <div className="syl-body">
            {t.subtopics.length > 0 && (
              <div>
                <div className="syl-label">Key concepts</div>
                <ul className="syl-subs">
                  {t.subtopics.map((x) => (
                    <li key={x.id} className={x.status}>
                      <label>
                        <input type="checkbox" checked={x.status === 'done'} disabled={!can || pending} onChange={(e) => run(() => setSubtopicStatus(x.id, e.target.checked ? 'done' : 'not_started'))} />
                        <span>{x.name}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {t.tips.length > 0 && (
              <div>
                <div className="syl-label">Preparation points</div>
                <ul className="syl-tips">{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
            <div className="syl-why">
              <div><b>Why this importance:</b> {t.importanceWhy}</div>
              <div><b>Expected weightage:</b> <WeightBadge w={t.weight} info /></div>
              {!s.optional && <div className="muted">Counts for {t.share.toFixed(1)}% of your syllabus progress{t.shareBasis === 'equal-share' ? ' (equal share of its subject, as there is no topic figure)' : ''}.</div>}
              {t.attempted > 0 && <div className="muted">Practice: {t.attempted} answered, {t.accuracy}% right{t.verified ? ` · ✓ practice-verified (${VERIFY_MIN_ATTEMPTED}+ answers at ${VERIFY_MIN_ACCURACY}%+)` : ''}.</div>}
            </div>
            {can && t.nextReviseAt && (
              <div className="syl-revise">
                <Icon name="repeat" size={15} /> {t.reviseDue ? 'Time to revise this topic.' : `Next revision: ${new Date(t.nextReviseAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`}
                {t.reviseDue && <button type="button" className="btn secondary" disabled={pending} onClick={() => run(() => markRevised(t.id))}>Mark revised</button>}
              </div>
            )}
            <div className="syl-links">
              <Link className="btn" href={`/learn/${t.id}`}>Study this topic</Link>
              {t.questionCount > 0 && (
                <form action={startAttempt}>
                  <input type="hidden" name="track" value={s.track} />
                  <input type="hidden" name="subject_id" value={s.id} />
                  <input type="hidden" name="topic_id" value={t.id} />
                  <input type="hidden" name="mode" value="practice" />
                  <input type="hidden" name="count" value={Math.min(20, t.questionCount)} />
                  <button className="btn secondary" type="submit">Practice {Math.min(20, t.questionCount)} questions</button>
                </form>
              )}
            </div>
            {can && <NoteBox key={t.id + t.note} topic={t} onSave={(v) => run(() => saveTopicNote(t.id, v))} pending={pending} />}
          </div>
        )}
      </div>
    );
  };

  const subjectCard = (s: SubjectView, topics: TopicView[]) => {
    const open = forceOpen || openSubjects.has(s.id);
    const done = s.topics.filter((t) => t.status === 'done').length;
    return (
      <section className={`card syl-subject${s.optional ? ' optional' : ''}`} key={s.id}>
        <button type="button" className="syl-subject-head" onClick={() => toggle(openSubjects, s.id, setOpenSubjects)} aria-expanded={open}>
          <span className="syl-caret" aria-hidden="true">{open ? '▾' : '▸'}</span>
          <span className="syl-subject-name">{s.name}</span>
          <span className="syl-pct">{s.optional ? '' : `${s.pct}%`}</span>
        </button>
        {s.desc && <p className="syl-desc">{s.desc}</p>}
        <div className="syl-chips">
          {!s.optional && <ImpBadge level={s.importance} why={s.importanceWhy} />}
          <WeightBadge w={s.weight} />
          <span className="muted">{done} of {s.topics.length} {s.topics.length === 1 ? 'topic' : 'topics'} done{s.item ? ` · ${s.item}` : ''}</span>
        </div>
        {can && !s.optional && <SubjectPractice s={s} />}
        {!s.optional && <Bar value={s.pct} tone={s.pct === 100 ? 'good' : ''} label={`${s.name} completed`} />}
        {open && (
          <>
            {s.tips.length > 0 && <ul className="syl-tips subj">{s.tips.map((x) => <li key={x}>{x}</li>)}<li className="muted">{s.importanceWhy}</li></ul>}
            <div className="syl-topics">{topics.map((t) => topicRow(s, t))}</div>
          </>
        )}
      </section>
    );
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Syllabus tracker</h1>
          <div className="sub">What to study, how much each part counts, and how much you have finished. Tick a topic when you have studied it.</div>
        </div>
      </div>

      {!can && <div className="notice info"><Link href="/signup">Sign up free</Link> to tick off topics. Your progress is saved to your account and shows on every device.</div>}
      {error && <div className="notice error" role="alert">{error}</div>}

      <div className="card syl-hero">
        <div className="syl-hero-top">
          <div><div className="syl-big">{data.pct}%</div><div className="muted">of the syllabus completed</div></div>
          <div className="syl-hero-facts">
            <div><b>{data.pct}%</b> completed</div>
            <div><b>{100 - data.pct}%</b> remaining</div>
            <div><b>{data.completed}</b> of {data.total} topics ticked</div>
          </div>
        </div>
        <Bar value={data.pct} tone={data.pct === 100 ? 'good' : ''} label="Syllabus completed" />
        <div className="syl-tracks">
          <div><div className="syl-track-top"><b>Trade (75 questions)</b><span>{trade.pct}%</span></div><Bar value={trade.pct} label="Trade part completed" /></div>
          <div><div className="syl-track-top"><b>General (25 questions)</b><span>{general.pct}%</span></div><Bar value={general.pct} label="General part completed" /></div>
        </div>
        {can && <HeroPractice data={data} />}
        <details className="wt-note">
          <summary>How completion is calculated</summary>
          <ul>
            <li>Completion is the sum of the weightage of the topics you have ticked, out of 100.</li>
            <li>A topic with its own figure counts by that figure. Where the papers give no topic figure, the subject&apos;s figure is shared equally among its topics. That is the fallback, and each topic says which applies.</li>
            <li>Subjects are not counted separately, only their topics. AI tools is outside the exam syllabus and does not count.</li>
          </ul>
        </details>
      </div>

      {can && <StudyNext data={data} />}

      <WeightNote />

      <div className="syl-controls">
        <div className="syl-tabs" role="tablist">
          {([['all', 'All'], ['trade', 'Trade'], ['non_trade', 'General']] as [Track, string][]).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={track === k} className={track === k ? 'on' : ''} onClick={() => setTrack(k)}>{l}</button>
          ))}
        </div>
        <input type="search" placeholder="Search subjects and topics" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the syllabus" />
        <select value={filter} onChange={(e) => setFilter(e.target.value as Filter)} aria-label="Filter topics">
          <option value="all">All topics</option>
          <option value="pending">Pending</option>
          <option value="done">Completed</option>
          <option value="high">High importance, pending</option>
          <option value="revise">Revise now</option>
          {can && <option value="proven">Practice says I know it, not ticked</option>}
          {can && <option value="recheck">Ticked, but weak in practice</option>}
          {can && <option value="unpractised">Not practised yet</option>}
        </select>
        <button type="button" className="btn secondary syl-expand" onClick={() => setOpenSubjects(openSubjects.size >= all.length ? new Set() : new Set(all.map((x) => x.id)))}>
          {openSubjects.size >= all.length ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="card"><div className="empty">Nothing matches. Try a different search or filter.</div></div>
      ) : (
        visible.map(({ s, topics }) => subjectCard(s, topics))
      )}

      {can && (
        <div className="card syl-reset">
          {confirmReset ? (
            <>
              <b>Reset all your syllabus progress?</b>
              <div className="muted">This clears every tick and note. It cannot be undone. Your test results are not affected.</div>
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

function PracticeChip({ t }: { t: TopicView }) {
  if (t.questionCount === 0) return null;
  if (t.attempted === 0 && t.seen === 0) return <span className="badge neutral">Not practised · {t.questionCount} Qs</span>;
  if (t.attempted === 0) return <span className="badge neutral">{t.seen}/{t.questionCount} tried</span>;
  const tone = t.attempted < VERIFY_MIN_ATTEMPTED ? 'neutral' : (t.accuracy ?? 0) >= VERIFY_MIN_ACCURACY ? 'good' : (t.accuracy ?? 0) < WEAK_BELOW ? 'bad' : 'warn';
  return <span className={`badge ${tone}`} title={`${t.seen} of ${t.questionCount} questions tried`}>{t.accuracy}% right · {t.seen}/{t.questionCount} tried</span>;
}

function SubjectPractice({ s }: { s: SubjectView }) {
  const p = practiceOf(s.topics);
  return (
    <div className="syl-practice">
      {p.attempted === 0 && p.seen === 0 ? <span className="muted">Not practised yet.</span> : p.accuracy === null ? <span className="muted">Practice: <b>{p.seen}</b> of {p.available} questions tried ({p.coverage}%)</span> : (
        <span className="muted">Practice: <b>{p.accuracy}%</b> right · <b>{p.seen}</b> of {p.available} questions tried ({p.coverage}%)</span>
      )}
      <Link href={`/performance/${s.slug}`}>Performance →</Link>
    </div>
  );
}

function HeroPractice({ data }: { data: Syllabus }) {
  const counted = data.subjects.filter((s) => !s.optional);
  const p = practiceOf(counted.flatMap((s) => s.topics));
  const topics = counted.flatMap((s) => s.topics);
  const proven = topics.filter((t) => t.verified).length;
  const unticked = topics.filter((t) => t.verified && t.status !== 'done').length;
  return (
    <div className="syl-hero-practice">
      <div className="syl-track-top"><b>Question bank practised</b><span>{p.coverage}%</span></div>
      <Bar value={p.coverage} tone="good" label="Question bank practised" />
      <div className="muted syl-small">
        {p.seen} of {p.available} questions answered{p.accuracy !== null ? `, ${p.accuracy}% right` : ''} · {proven} {proven === 1 ? 'topic' : 'topics'} proven in practice ({VERIFY_MIN_ATTEMPTED}+ answers at {VERIFY_MIN_ACCURACY}%+)
        {unticked > 0 && <> · <b>{unticked} of them not ticked yet</b>. Use the filter “Practice says I know it” to tick them.</>}
        {' '}<Link href="/performance">Performance by subject →</Link>
      </div>
    </div>
  );
}

function StudyNext({ data }: { data: Syllabus }) {
  const list = studyNext(data.subjects);
  if (list.length === 0) return null;
  return (
    <section className="card syl-next" aria-labelledby="syl-next">
      <div className="card-head"><h2 id="syl-next">Study next</h2><span className="hint">Most exam weight, not yet done or proven</span></div>
      <ol>
        {list.map(({ s, t }) => (
          <li key={t.id}>
            <div>
              <b>{t.name}</b>
              <small className="muted">{s.name} · <WeightBadge w={t.weight} />{t.attempted > 0 ? ` · ${t.accuracy}% right in ${t.attempted} answers` : ' · not practised yet'}</small>
            </div>
            <div className="syl-next-actions">
              <Link className="btn" href={`/learn/${t.id}`}>Study</Link>
              {t.questionCount > 0 && (
                <form action={startAttempt}>
                  <input type="hidden" name="track" value={s.track} />
                  <input type="hidden" name="subject_id" value={s.id} />
                  <input type="hidden" name="topic_id" value={t.id} />
                  <input type="hidden" name="mode" value="practice" />
                  <input type="hidden" name="count" value={Math.min(20, t.questionCount)} />
                  <button className="btn secondary" type="submit">Practise {Math.min(20, t.questionCount)}</button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
