import Link from 'next/link';
import type React from 'react';
import SubmitButton from '@/components/SubmitButton';
import { levelName } from '@/lib/papers';
import { setDailyGoal, startMistakesAttempt } from '../actions';
import Icon from '@/components/Icon';

export type More = {
  today_answered: number;
  practice_days: string[];
  week: { day: string; sec: number }[];
  levels: { level: number; answered: number; correct: number }[];
  avg_sec: number | null;
  best_pct: number | null;
  open_attempt: { id: string; mode: string; title: string; total: number; answered: number } | null;
  next_paper: { id: string; title: string; reason: string } | null;
  mistakes: number;
  daily_goal: number;
  target_date: string | null;
  streak: { current: number; best: number } | null;
};

const EXAM_SEC_PER_Q = 72;

export function istToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

export function ResumeCard({ a }: { a: NonNullable<More['open_attempt']> }) {
  return (
    <div className="card hero-card">
      <div>
        <div className="label">Continue where you left off</div>
        <div className="hero-title">{a.title}</div>
        <div className="muted">{a.mode === 'exam' ? 'Timed exam' : 'Practice'} · {a.answered} of {a.total} answered</div>
      </div>
      <Link href={`/test/${a.id}`} className="btn">Resume</Link>
    </div>
  );
}

export function GoalCard({ done, goal }: { done: number; goal: number }) {
  const pct = Math.min(100, Math.round((100 * done) / goal));
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="card goal-card">
      <div className="label">Today&apos;s goal</div>
      <div className="goal-body">
        <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`${done} of ${goal} questions today`}>
          <circle cx="42" cy="42" r={r} fill="none" stroke="var(--border)" strokeWidth="8" />
          <circle cx="42" cy="42" r={r} fill="none" stroke={pct >= 100 ? 'var(--success)' : 'var(--brand-600)'} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 42 42)" />
          <text x="42" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text)">{pct}%</text>
        </svg>
        <div>
          <div className="hero-title">{done} / {goal}</div>
          <div className="muted">{pct >= 100 ? 'Goal reached. Great work.' : `${goal - done} questions to go`}</div>
        </div>
      </div>
      <details className="goal-edit">
        <summary>Change goal</summary>
        <form action={setDailyGoal} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <select name="goal" defaultValue={goal} aria-label="Daily goal">
            {[10, 20, 30, 50, 100].map((n) => <option key={n} value={n}>{n} questions</option>)}
          </select>
          <SubmitButton className="btn secondary" pendingText="…">Save</SubmitButton>
        </form>
      </details>
    </div>
  );
}

export function CountdownCard({ target, total, seen, mistakes, papersLeft }: { target: string | null; total: number; seen: number; mistakes: number; papersLeft: number }) {
  const days = target ? Math.round((Date.parse(target) - Date.parse(istToday())) / 86400000) : null;
  const left = Math.max(total - seen, 0);
  const pctSeen = total > 0 ? Math.min(100, Math.round((100 * seen) / total)) : 0;
  const perDay = days !== null && days > 0 && left > 0 ? Math.ceil(left / days) : 0;
  return (
    <div className="card">
      <div className="label">Exam countdown</div>
      {days === null ? (
        <div className="muted" style={{ marginTop: 8 }}><Link href="/profile">Add your exam date</Link> to see the days left and a pace to follow.</div>
      ) : (
        <div className="hero-title">{days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} to go` : days === 0 ? 'Exam day. Good luck.' : 'Exam date has passed'}</div>
      )}
      {total > 0 && (
        <>
          <div className="bank-bar" role="img" aria-label={`${seen} of ${total} questions seen`}><span style={{ width: `${pctSeen}%` }} /></div>
          <div className="bank-stats">
            <div><b>{total}</b><span>in the bank</span></div>
            <div><b>{seen}</b><span>attempted</span></div>
            <div><b>{left}</b><span>not seen yet</span></div>
            <div><b>{mistakes}</b><span>mistakes to retry</span></div>
          </div>
          <div className="muted" style={{ marginTop: 8 }}>
            {days !== null && days > 0 && left > 0 ? `About ${perDay} new questions a day covers the rest in time.` : left === 0 ? 'You have seen every question. Keep revising.' : papersLeft > 0 ? `${papersLeft} papers not tried yet.` : ''}
          </div>
        </>
      )}
    </div>
  );
}

export function MistakesCard({ n }: { n: number }) {
  return (
    <div className="card">
      <div className="label">Review mistakes</div>
      {n > 0 ? (
        <>
          <div className="hero-title">{n} to retry</div>
          <div className="muted" style={{ marginBottom: 10 }}>Questions you last got wrong, in a fresh practice test.</div>
          <form action={startMistakesAttempt}><SubmitButton pendingText="Starting…">Retry my mistakes</SubmitButton></form>
        </>
      ) : (
        <div className="muted" style={{ marginTop: 8 }}>No mistakes to retry. Wrong answers will collect here.</div>
      )}
    </div>
  );
}

export function NextPaperCard({ p }: { p: NonNullable<More['next_paper']> }) {
  return (
    <div className="card">
      <div className="label">Suggested next</div>
      <div className="hero-title">{p.title}</div>
      <div className="muted" style={{ marginBottom: 10 }}>{p.reason}</div>
      <Link href={`/practice/paper/${p.id}`} className="btn secondary">Open paper</Link>
    </div>
  );
}

export function Calendar({ days }: { days: string[] }) {
  const today = istToday();
  const [y, m] = today.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const lead = first.getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const set = new Set(days);
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const label = first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const practised = Array.from({ length: count }, (_, i) => i + 1).filter((d) => set.has(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`)).length;
  return (
    <div className="card">
      <div className="card-head"><h2>Study calendar</h2><span className="hint">{label} · {practised} {practised === 1 ? 'day' : 'days'} practised</span></div>
      <div className="cal">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="cal-h">{d}</span>)}
        {cells.map((d, i) => {
          if (d === null) return <span key={i} />;
          const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          return <span key={i} className={`cal-d${set.has(iso) ? ' on' : ''}${iso === today ? ' today' : ''}`} title={set.has(iso) ? 'Practised' : ''}>{d}</span>;
        })}
      </div>
    </div>
  );
}

export function WeekChart({ week }: { week: More['week'] }) {
  const max = Math.max(...week.map((w) => w.sec), 60);
  const totalMin = Math.round(week.reduce((a, w) => a + w.sec, 0) / 60);
  const active = week.filter((w) => w.sec > 0).length;
  return (
    <div className="card">
      <div className="card-head"><h2>This week</h2><span className="hint">{totalMin} min · {active} of 7 days</span></div>
      <div className="trend" style={{ height: 120 }}>
        {week.map((w) => {
          const min = Math.round(w.sec / 60);
          return (
            <div key={w.day} className="trend-col" title={`${min} min`}>
              <span className="trend-val">{min || ''}</span>
              <span className="trend-bar" style={{ height: `${Math.max((100 * w.sec) / max, 4)}%`, opacity: w.sec ? 1 : 0.25 }} />
              <span className="trend-val">{new Date(w.day + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'narrow', timeZone: 'UTC' })}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LevelsAndSpeed({ levels, avgSec }: { levels: More['levels']; avgSec: number | null }) {
  return (
    <div className="card">
      <div className="card-head"><h2>By difficulty</h2><span className="hint">Accuracy at each level</span></div>
      {levels.length === 0 ? (
        <div className="empty">Answer some questions to see this.</div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {levels.map((l) => {
            const p = Math.round((100 * l.correct) / l.answered);
            return (
              <div key={l.level}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 4 }}>
                  <b>{levelName(l.level)}</b><span className="muted">{p}% · {l.answered} answered</span>
                </div>
                <div className={`bar ${p < 60 ? 'bad' : p >= 80 ? 'good' : ''}`}><span style={{ width: `${p}%` }} /></div>
              </div>
            );
          })}
        </div>
      )}
      {avgSec !== null && (
        <p className="muted" style={{ margin: '16px 0 0', fontSize: '0.9rem' }}>
          Speed: <b>{avgSec} s</b> per question on average. The exam allows {EXAM_SEC_PER_Q} s.{' '}
          {avgSec <= EXAM_SEC_PER_Q ? 'You are within time.' : 'Try to speed up.'}
        </p>
      )}
    </div>
  );
}

export type Badge = { id: string; name: string; hint: string; earned: boolean };

export function Badges({ list }: { list: Badge[] }) {
  return (
    <div className="card">
      <div className="card-head"><h2>Badges</h2><span className="hint">{list.filter((b) => b.earned).length} of {list.length} earned</span></div>
      <div className="badges">
        {list.map((b) => (
          <div key={b.id} className={`badge-tile${b.earned ? ' on' : ''}`} title={b.hint}>
            <span className="badge-icon" aria-hidden="true"><Icon name="star" size={22} filled={b.earned} /></span>
            <b>{b.name}</b>
            <span className="muted">{b.hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export type WeakTopic = {
  topic_id: string;
  name: string;
  subject_id: string;
  subject: string;
  attempted: number;
  correct: number;
  paper_id: string | null;
  mistakes: number;
  missed: string[];
  levels: { level: number; answered: number; correct: number }[];
};

export const WEAK_BELOW = 80;
export const WEAK_MIN = 10;

const clip = (t: string, n = 150) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);

// How many more questions, all answered correctly, lift a topic to the target accuracy.
function toTarget(correct: number, attempted: number): number {
  return Math.max(0, Math.ceil((WEAK_BELOW / 100 * attempted - correct) / (1 - WEAK_BELOW / 100)));
}

export function WeakTopics({ list, anyPractised }: { list: WeakTopic[]; anyPractised: boolean }) {
  const worst = list[0];
  return (
    <div className="card">
      <div className="card-head">
        <h2>Weak topics</h2>
        <span className="hint">Flagged after {WEAK_MIN} answered questions below {WEAK_BELOW}% accuracy</span>
      </div>

      {list.length === 0 ? (
        <div className="empty">
          {anyPractised
            ? `No weak topics. Every topic with ${WEAK_MIN}+ answers is at ${WEAK_BELOW}% or better. Keep it up.`
            : `Answer at least ${WEAK_MIN} questions in a topic and it is checked here.`}
        </div>
      ) : (
        <>
          <div className="weak-plan">
            <b>Your plan:</b> start with <b>{worst.name}</b>
            {worst.mistakes > 0 ? <>. Retry its {worst.mistakes} missed {worst.mistakes === 1 ? 'question' : 'questions'}, then read the notes.</> : <>. Practise its paper, then read the notes.</>}
            {list.length > 1 && <> {list.length - 1} more {list.length === 2 ? 'topic needs' : 'topics need'} attention after that.</>}
          </div>

          <div className="weak-list">
            {list.map((w) => {
              const p = Math.round((100 * w.correct) / w.attempted);
              const wrong = w.attempted - w.correct;
              const sev = p < 50 ? { cls: 'bad', label: 'Critical' } : p < 65 ? { cls: 'bad', label: 'Weak' } : { cls: 'open', label: 'Almost there' };
              const levels = w.levels.filter((l) => l.answered >= 3).map((l) => ({ ...l, pct: Math.round((100 * l.correct) / l.answered) }));
              const lowest = levels.length > 1 ? levels.reduce((a, b) => (b.pct < a.pct ? b : a)) : null;
              return (
                <div key={w.topic_id} className="weak-item">
                  <div className="weak-head">
                    <div>
                      <b>{w.name}</b>
                      <div className="muted" style={{ fontSize: '0.84rem' }}>{w.subject}</div>
                    </div>
                    <span className={`badge ${sev.cls}`}>{sev.label} · {p}%</span>
                  </div>

                  <div className="weak-bar" title={`Target ${WEAK_BELOW}%`}>
                    <div className={`bar ${p < 60 ? 'bad' : 'warn'}`}><span style={{ width: `${p}%` }} /></div>
                    <i className="weak-target" style={{ left: `${WEAK_BELOW}%` }} aria-hidden="true" />
                  </div>
                  <div className="muted weak-line">
                    {w.correct} correct, {wrong} wrong of {w.attempted}. About <b>{toTarget(w.correct, w.attempted)}</b> more right answers in a row reach {WEAK_BELOW}%.
                  </div>

                  {levels.length > 0 && (
                    <div className="weak-levels">
                      {levels.map((l) => (
                        <span key={l.level} className={`chip ${l.pct < 60 ? 'bad' : l.pct < WEAK_BELOW ? 'warn' : 'good'}`}>
                          {levelName(l.level)} {l.pct}% <small>({l.answered})</small>
                        </span>
                      ))}
                      {lowest && lowest.pct < WEAK_BELOW && <span className="muted" style={{ fontSize: '0.84rem' }}>Weakest at {levelName(lowest.level)}.</span>}
                    </div>
                  )}

                  {w.missed.length > 0 && (
                    <details className="weak-missed">
                      <summary>Questions you missed ({w.mistakes})</summary>
                      <ul>{w.missed.map((q, i) => <li key={i}>{clip(q)}</li>)}</ul>
                    </details>
                  )}

                  <div className="weak-actions">
                    {w.mistakes > 0 && (
                      <form action={startMistakesAttempt}>
                        <input type="hidden" name="topic" value={w.topic_id} />
                        <SubmitButton pendingText="Starting…">Retry {Math.min(w.mistakes, 20)} {w.mistakes === 1 ? 'mistake' : 'mistakes'}</SubmitButton>
                      </form>
                    )}
                    {w.paper_id && <Link href={`/practice/paper/${w.paper_id}`} className="btn secondary">Practise paper</Link>}
                    <Link href={`/notes/topic/${w.topic_id}`} className="btn secondary">Read notes</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// The one thing to do now. Picks the most useful action from what the student has open, missed or not yet tried.
export function NextStepCard({ open, mistakes, weak, next }: { open: More['open_attempt']; mistakes: number; weak: WeakTopic | undefined; next: More['next_paper'] }) {
  let eyebrow = 'Today';
  let title = 'Start your first practice';
  let body = 'Pick a subject and answer a few questions. Your coach unlocks after 10 answers.';
  let primary: React.ReactNode = <Link href="/practice" className="btn light">Start practising</Link>;
  let extra: React.ReactNode = null;

  if (open) {
    eyebrow = 'Pick up where you left off';
    title = open.title;
    body = `${open.mode === 'exam' ? 'Timed exam' : 'Practice'} · ${open.answered} of ${open.total} answered`;
    primary = <Link href={`/test/${open.id}`} className="btn light">Resume</Link>;
  } else if (weak) {
    const p = Math.round((100 * weak.correct) / weak.attempted);
    eyebrow = 'Your biggest chance to gain marks';
    title = `Fix ${weak.name}`;
    body = `You are at ${p}% over ${weak.attempted} questions in ${weak.subject}.`;
    primary =
      weak.mistakes > 0 ? (
        <form action={startMistakesAttempt}>
          <input type="hidden" name="topic" value={weak.topic_id} />
          <SubmitButton className="btn light" pendingText="Starting…">Retry {Math.min(weak.mistakes, 20)} {weak.mistakes === 1 ? 'mistake' : 'mistakes'}</SubmitButton>
        </form>
      ) : weak.paper_id ? (
        <Link href={`/practice/paper/${weak.paper_id}`} className="btn light">Practise this topic</Link>
      ) : (
        <Link href={`/notes/topic/${weak.topic_id}`} className="btn light">Read the notes</Link>
      );
    extra = <Link href={`/notes/topic/${weak.topic_id}`} className="btn outline-light">Read notes</Link>;
  } else if (mistakes > 0) {
    eyebrow = 'Quick win';
    title = `Retry ${mistakes} ${mistakes === 1 ? 'question' : 'questions'} you missed`;
    body = 'Wrong answers you fix now are the ones you will not repeat in the exam.';
    primary = (
      <form action={startMistakesAttempt}><SubmitButton className="btn light" pendingText="Starting…">Retry my mistakes</SubmitButton></form>
    );
  } else if (next) {
    eyebrow = 'Suggested next';
    title = next.title;
    body = next.reason;
    primary = <Link href={`/practice/paper/${next.id}`} className="btn light">Open paper</Link>;
  }

  return (
    <div className="next-step">
      <div>
        <div className="next-eyebrow">{eyebrow}</div>
        <div className="next-title">{title}</div>
        <div className="next-body">{body}</div>
      </div>
      <div className="next-actions">{primary}{extra}</div>
    </div>
  );
}

// Scores over the last tests as a line, with the 80% target marked.
export function TrendChart({ values }: { values: number[] }) {
  const W = 640;
  const H = 170;
  const padX = 34;
  const top = 22;
  const bottom = 26;
  const y = (v: number) => top + ((100 - v) / 100) * (H - top - bottom);
  const x = (i: number) => (values.length === 1 ? W / 2 : padX + (i * (W - 2 * padX)) / (values.length - 1));
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
  const color = (v: number) => (v < 60 ? 'var(--danger)' : v < WEAK_BELOW ? 'var(--warning)' : 'var(--success)');
  return (
    <svg className="trend-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Scores, oldest to newest: ${values.join('%, ')}%`}>
      {[0, 50, 100].map((g) => (
        <g key={g}>
          <line x1="0" x2={W} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeWidth="1" />
          <text x="0" y={y(g) - 4} fontSize="10" fill="var(--muted)">{g}%</text>
        </g>
      ))}
      <line x1="0" x2={W} y1={y(WEAK_BELOW)} y2={y(WEAK_BELOW)} stroke="var(--success)" strokeWidth="1.2" strokeDasharray="5 4" />
      <text x={W} y={y(WEAK_BELOW) - 4} fontSize="10" fill="var(--success)" textAnchor="end">Target {WEAK_BELOW}%</text>
      {values.length > 1 && <polyline points={pts} fill="none" stroke="var(--brand-600)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
      {values.map((v, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(v)} r="5.5" fill={color(v)} stroke="#fff" strokeWidth="2" />
          {(values.length <= 5 || i === values.length - 1 || v === Math.max(...values) || v === Math.min(...values)) && (
            <text x={x(i)} y={Math.max(y(v) - 11, 11)} fontSize="12" fontWeight="700" textAnchor="middle" fill="var(--text)">{v}%</text>
          )}
        </g>
      ))}
    </svg>
  );
}
