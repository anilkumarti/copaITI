import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { levelName } from '@/lib/papers';
import { setDailyGoal, startMistakesAttempt } from '../actions';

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

export function CountdownCard({ target, papersLeft }: { target: string | null; papersLeft: number }) {
  if (!target) {
    return (
      <div className="card">
        <div className="label">Exam countdown</div>
        <div className="muted" style={{ marginTop: 8 }}><Link href="/profile">Add your exam date</Link> to see the days left and a pace to follow.</div>
      </div>
    );
  }
  const days = Math.round((Date.parse(target) - Date.parse(istToday())) / 86400000);
  const perWeek = days > 0 && papersLeft > 0 ? Math.ceil((papersLeft / days) * 7) : 0;
  return (
    <div className="card">
      <div className="label">Exam countdown</div>
      <div className="hero-title">{days > 0 ? `${days} ${days === 1 ? 'day' : 'days'} to go` : days === 0 ? 'Exam day. Good luck.' : 'Exam date has passed'}</div>
      <div className="muted">
        {days > 0 && papersLeft > 0 ? `${papersLeft} papers not tried yet. About ${perWeek} a week finishes them in time.` : days > 0 ? 'You have tried every paper. Keep revising.' : <Link href="/profile">Update your exam date</Link>}
      </div>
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
  return (
    <div className="card">
      <div className="card-head"><h2>This week</h2><span className="hint">Minutes practised each day</span></div>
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
            <span className="badge-icon" aria-hidden="true">{b.earned ? '★' : '☆'}</span>
            <b>{b.name}</b>
            <span className="muted">{b.hint}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
