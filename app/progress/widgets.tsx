import Link from 'next/link';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';
import { istDay as istToday } from '@/lib/focus';
import { formatDate } from '@/lib/format';
import { FEW, pctOf, progressTone, type SubjectGroup } from '@/lib/overview';
import { levelName } from '@/lib/papers';
import { startMistakesAttempt } from '../actions';

export type More = {
  practice_days: string[];
  week: { day: string; sec: number }[];
  levels: { level: number; answered: number; correct: number }[];
  avg_sec: number | null;
  best_pct: number | null;
};

const EXAM_SEC_PER_Q = 72;

// Full-mock scores out of 100, oldest to newest. Each point opens that result. The list of tests below has the same numbers.
export function MockChart({ scores }: { scores: { id: string; at: string; score: number }[] }) {
  const W = 640, H = 180, left = 34, right = 24, top = 24, bottom = 28;
  const y = (v: number) => top + ((100 - v) / 100) * (H - top - bottom);
  const x = (i: number) => (scores.length === 1 ? W / 2 : left + 16 + (i * (W - left - right - 32)) / (scores.length - 1));
  const last = scores.length - 1;
  const best = scores.reduce((b, s, i) => (s.score > scores[b].score ? i : b), 0);
  return (
    <svg className="mock-chart" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Full mock scores out of 100, oldest to newest">
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={left} x2={W - right} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeWidth="1" />
          <text x={left - 8} y={y(g) + 4} fontSize="11" fill="var(--muted)" textAnchor="end">{g}</text>
        </g>
      ))}
      {scores.length > 1 && <polyline points={scores.map((s, i) => `${x(i)},${y(s.score)}`).join(' ')} fill="none" stroke="var(--brand-600)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
      {scores.map((s, i) => (
        <a key={s.id} href={`/result/${s.id}`} aria-label={`${formatDate(s.at)}: ${s.score} out of 100`}>
          <title>{`${formatDate(s.at)}: ${s.score} out of 100`}</title>
          <circle cx={x(i)} cy={y(s.score)} r="16" fill="transparent" />
          <circle className="dot" cx={x(i)} cy={y(s.score)} r="5" fill="var(--brand-600)" stroke="#fff" strokeWidth="2" />
          {(i === last || i === best) && <text x={x(i)} y={y(s.score) - 12} fontSize="13" fontWeight="700" textAnchor="middle" fill="var(--text)">{s.score}</text>}
          {(i === 0 || i === last) && <text x={x(i)} y={H - 8} fontSize="11" textAnchor="middle" fill="var(--muted)">{formatDate(s.at).replace(/ \d{4}$/, '')}</text>}
        </a>
      ))}
    </svg>
  );
}

// Practice by subject. A percentage appears only after enough answers to mean something.
export function SubjectBars({ groups }: { groups: SubjectGroup[] }) {
  const sum = (g: SubjectGroup, k: 'attempted' | 'correct' | 'seen' | 'available') => g.topics.reduce((n, t) => n + t[k], 0);
  const rows = groups
    .map((g) => ({ id: g.id, name: g.name_en, attempted: sum(g, 'attempted'), correct: sum(g, 'correct'), seen: sum(g, 'seen'), available: sum(g, 'available') }))
    .filter((s) => s.attempted > 0)
    .sort((a, b) => Number(a.attempted < FEW) - Number(b.attempted < FEW) || pctOf(a.correct, a.attempted) - pctOf(b.correct, b.attempted));
  if (!rows.length) return <div className="empty">Nothing yet. <Link href="/learn">Pick a topic</Link> and take its quiz.</div>;
  return (
    <div className="sbars">
      {rows.map((s) => {
        const few = s.attempted < FEW;
        const p = pctOf(s.correct, s.attempted);
        return (
          <Link key={s.id} href={`/practice/${s.id}`} className="sbar">
            <span className="sbar-top"><span className="sbar-name">{s.name}</span><b>{few ? `${s.seen} of ${s.available} tried` : `${p}%`}</b></span>
            {!few && <span className={`bar ${progressTone(s)}`} aria-hidden="true"><span style={{ width: `${p}%` }} /></span>}
            <small className="muted">{few ? `${FEW - s.attempted} more answers to see a percentage` : `${s.attempted} answers · ${s.seen} of ${s.available} questions tried`}</small>
          </Link>
        );
      })}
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
    <div className="card" id="weak">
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
            {worst.mistakes > 0 ? <>. Retry its {worst.mistakes} missed {worst.mistakes === 1 ? 'question' : 'questions'}, then read its notes.</> : <>. Read its notes, then take its quiz.</>}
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
                    <Link href={`/learn/${w.topic_id}`} className="btn secondary">Open topic</Link>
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
