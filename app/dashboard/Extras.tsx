import Link from 'next/link';
import { istToday } from './widgets';
import Icon from '@/components/Icon';

// Seven dots, oldest to today, filled when the student practised that day.
export function WeekStrip({ days, streak }: { days: string[]; streak: number }) {
  const set = new Set(days);
  const today = istToday();
  const base = Date.parse(today + 'T00:00:00Z');
  const cells = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base - (6 - i) * 86400000);
    const iso = d.toISOString().slice(0, 10);
    return { iso, on: set.has(iso), label: d.toLocaleDateString('en-IN', { weekday: 'narrow', timeZone: 'UTC' }), today: iso === today };
  });
  const active = cells.filter((c) => c.on).length;
  return (
    <div className="week-strip" aria-label={`Practised ${active} of the last 7 days`}>
      <div className="ws-top">
        <span className="ws-streak"><Icon name="flame" size={18} filled /> {streak} {streak === 1 ? 'day' : 'days'} streak</span>
        <span className="muted">{active} of 7 days this week</span>
      </div>
      <div className="ws-dots">
        {cells.map((c) => (
          <span key={c.iso} className={`ws-dot${c.on ? ' on' : ''}${c.today ? ' today' : ''}`}>
            <i>{c.on ? '✓' : ''}</i>
            <small>{c.label}</small>
          </span>
        ))}
      </div>
    </div>
  );
}

// One headline number. It is an estimate: half accuracy, 30% how much of the syllabus has been seen,
// 20% the average of the last three tests (when there are none, accuracy stands in for it).
export function readiness(answered: number, correct: number, seen: number, available: number, trend: number[]) {
  if (answered < 20 || available === 0) return null;
  const acc = (100 * correct) / answered;
  const cov = Math.min(100, (100 * seen) / available);
  const last = trend.slice(-3);
  const recent = last.length ? last.reduce((a, b) => a + b, 0) / last.length : acc;
  return { score: Math.round(0.5 * acc + 0.3 * cov + 0.2 * recent), acc: Math.round(acc), cov: Math.round(cov), recent: Math.round(recent) };
}

export function ReadinessCard({ r, answered, focus }: { r: ReturnType<typeof readiness>; answered: number; focus?: { names: string; score: number } | null }) {
  if (!r) {
    return (
      <div className="card readiness">
        <div className="label">Exam readiness</div>
        <div className="muted" style={{ marginTop: 6 }}>Answer {Math.max(20 - answered, 0)} more questions to see your readiness score.</div>
      </div>
    );
  }
  const tone = r.score >= 75 ? 'good' : r.score >= 55 ? 'warn' : 'bad';
  const msg = r.score >= 75 ? 'On track. Keep revising weak topics.' : r.score >= 55 ? 'Getting there. Cover more of the syllabus.' : 'Early days. Practise a little every day.';
  return (
    <div className="card readiness">
      <div className="label">Exam readiness <span className="hint">estimate</span></div>
      <div className="rd-main">
        <div className={`rd-num ${tone}`}>{r.score}<small>%</small></div>
        <div>
          <div className="rd-msg">{msg}</div>
          <div className="muted rd-parts">Accuracy {r.acc}% · Syllabus seen {r.cov}% · Recent tests {r.recent}%</div>
        </div>
      </div>
      <span className={`bar ${tone}`} aria-hidden="true"><span style={{ width: `${r.score}%` }} /></span>
      {focus && <div className="muted rd-parts" style={{ marginTop: 10 }}>For your focus ({focus.names}): <b>{focus.score}%</b></div>}
    </div>
  );
}

export function RankCard({ rank, total }: { rank: number | null; total: number }) {
  return (
    <Link href="/leaderboard?period=week" className="card stat rank-card">
      <div className="label">Rank this week</div>
      <div className="value">{rank ? `#${rank}` : '–'}</div>
      <div className="stat-sub">{rank ? (total >= 50 ? 'of 50+ students' : `of ${total} ${total === 1 ? 'student' : 'students'}`) : 'answer 10 this week'}</div>
    </Link>
  );
}

export type SubjectBar = { id: string; name: string; pct: number | null; attempted: number; seen: number; available: number };
export function SubjectBars({ list }: { list: SubjectBar[] }) {
  return (
    <div className="sbars">
      {list.map((s) => {
        const tone = s.pct === null ? '' : s.attempted < 10 ? 'thin' : s.pct < 60 ? 'bad' : s.pct < 80 ? 'warn' : 'good';
        return (
          <Link key={s.id} href={`/practice/${s.id}`} className="sbar">
            <span className="sbar-top"><span className="sbar-name">{s.name}</span><b>{s.pct === null ? '–' : `${s.pct}%`}</b></span>
            <span className={`bar ${tone}`} aria-hidden="true"><span style={{ width: `${s.pct ?? 0}%` }} /></span>
            <small className="muted">{s.attempted} answered · seen {s.seen} of {s.available}</small>
          </Link>
        );
      })}
    </div>
  );
}
