import { istDay as istToday } from '@/lib/focus';
import { formatDate } from '@/lib/format';

export type More = {
  practice_days: string[];
  week: { day: string; sec: number }[];
  levels: { level: number; answered: number; correct: number }[];
  avg_sec: number | null;
  best_pct: number | null;
};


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
