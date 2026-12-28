import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { startMistakesAttempt } from '../actions';

// Pieces of the Progress page: rings, the subject map, the focus list, test scores by week and milestones.

export type Tone = 'good' | 'mid' | 'bad' | 'none';
export const toneOf = (pct: number | null): Tone => (pct === null ? 'none' : pct >= 80 ? 'good' : pct >= 60 ? 'mid' : 'bad');

export function Ring({ value, label, center, sub, hue }: { value: number; label: string; center: string; sub: string; hue: number }) {
  const r = 34, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, value));
  return (
    <div className="pr-ring" style={{ ['--h' as string]: hue }}>
      <svg viewBox="0 0 84 84" aria-hidden="true">
        <circle cx="42" cy="42" r={r} className="pr-ring-bg" />
        <circle cx="42" cy="42" r={r} className="pr-ring-fg" strokeDasharray={`${(v / 100) * c} ${c}`} transform="rotate(-90 42 42)" />
      </svg>
      <b className="pr-ring-c">{center}</b>
      <span className="pr-ring-l">{label}</span>
      <span className="pr-ring-s">{sub}</span>
    </div>
  );
}

// ---- Subject map ---------------------------------------------------------------------------------
export type SubjectPoint = {
  id: string; slug: string; name: string; marks: number; optional: boolean;
  attempted: number; accuracy: number | null; coverage: number; seen: number; available: number;
};
export type Zone = 'keep' | 'wider' | 'fix' | 'build' | 'new';
export const ZONES: Record<Zone, { label: string; hint: string }> = {
  keep: { label: 'Keep it up', hint: 'Good accuracy and much of the bank tried' },
  wider: { label: 'Go wider', hint: 'Good accuracy, but little of the bank tried yet' },
  fix: { label: 'Fix these', hint: 'Practised a lot, accuracy still low' },
  build: { label: 'Build up', hint: 'Low accuracy and little practice so far' },
  new: { label: 'Not started', hint: 'Too few answers to say yet' },
};
export const GOOD_ACC = 80; // the app's "strong" line, so tags and colours agree
export const WIDE_COV = 40;
export const zoneOf = (s: SubjectPoint, few: number): Zone =>
  s.attempted < few || s.accuracy === null ? 'new'
    : s.accuracy >= GOOD_ACC ? (s.coverage >= WIDE_COV ? 'keep' : 'wider')
      : s.coverage >= WIDE_COV ? 'fix' : 'build';

// Coverage across, accuracy up; bubble size is the subject's share of the exam.
export function SubjectMap({ list }: { list: SubjectPoint[] }) {
  const W = 560, H = 300, L = 40, R = 16, T = 14, B = 34;
  const x = (v: number) => L + (v / 100) * (W - L - R);
  const y = (v: number) => T + ((100 - v) / 100) * (H - T - B);
  const maxMarks = Math.max(...list.map((s) => s.marks), 1);
  const rad = (m: number) => 7 + 15 * Math.sqrt(m / maxMarks);
  const shown = [...list].sort((a, b) => b.marks - a.marks);
  return (
    <svg className="pr-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Subjects by how much of the question bank you tried (across) and your accuracy (up). Bigger circles are worth more exam marks.">
      <rect x={x(WIDE_COV)} y={y(100)} width={x(100) - x(WIDE_COV)} height={y(GOOD_ACC) - y(100)} className="pr-q keep" />
      <rect x={x(0)} y={y(100)} width={x(WIDE_COV) - x(0)} height={y(GOOD_ACC) - y(100)} className="pr-q wider" />
      <rect x={x(WIDE_COV)} y={y(GOOD_ACC)} width={x(100) - x(WIDE_COV)} height={y(0) - y(GOOD_ACC)} className="pr-q fix" />
      <rect x={x(0)} y={y(GOOD_ACC)} width={x(WIDE_COV) - x(0)} height={y(0) - y(GOOD_ACC)} className="pr-q build" />
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <text x={L - 8} y={y(g) + 4} className="pr-axis" textAnchor="end">{g}%</text>
          <text x={x(g)} y={H - 16} className="pr-axis" textAnchor="middle">{g}%</text>
        </g>
      ))}
      <text x={x(100) - 6} y={y(100) + 16} className="pr-qlabel" textAnchor="end">Keep it up</text>
      <text x={x(0) + 6} y={y(100) + 16} className="pr-qlabel">Go wider</text>
      <text x={x(100) - 6} y={y(0) - 8} className="pr-qlabel" textAnchor="end">Fix these</text>
      <text x={x(0) + 6} y={y(0) - 8} className="pr-qlabel">Build up</text>
      <text x={(L + W - R) / 2} y={H - 2} className="pr-axis strong" textAnchor="middle">Question bank tried →</text>
      <text x={12} y={(T + H - B) / 2} className="pr-axis strong" textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`}>Accuracy →</text>
      {shown.map((s) => (
        <a key={s.id} href={`/performance/${s.slug}`} aria-label={`${s.name}: ${s.accuracy}% right, ${s.coverage}% of the bank tried`}>
          <title>{`${s.name}\n${s.accuracy}% right · ${s.seen} of ${s.available} questions tried · ≈${s.marks} exam marks`}</title>
          <circle cx={x(s.coverage)} cy={y(s.accuracy ?? 0)} r={rad(s.marks)} className={`pr-dot ${zoneOf(s, 0)}`} />
          <text x={x(s.coverage) + (s.coverage > 70 ? -1 : 1) * (rad(s.marks) + 5)} y={y(s.accuracy ?? 0) + 4} className="pr-dot-t" textAnchor={s.coverage > 70 ? 'end' : 'start'}>{short(s.name)}</text>
        </a>
      ))}
    </svg>
  );
}
const short = (n: string) => n.replace(/\s*\(.*\)/, '').split(/ and | & /)[0].split(' ').slice(0, 2).join(' ');

// ---- Focus list -------------------------------------------------------------------------------------
export type Focus = { id: string; name: string; subject: string; accuracy: number; attempted: number; mistakes: number; stake: number };

function FocusRow({ f, n }: { f: Focus; n: number }) {
  return (
    <li className="pr-focus-row">
      <span className="pr-focus-n" aria-hidden="true">{n}</span>
      <div className="pr-focus-text">
        <Link href={`/learn/${f.id}`}><b>{f.name}</b></Link>
        <small>{f.subject} · {f.attempted} answered{f.stake >= 0.05 ? ` · ≈${f.stake.toFixed(1)} marks to win` : ''}</small>
      </div>
      <span className={`pr-pct ${toneOf(f.accuracy)}`}>{f.accuracy}%</span>
      {f.mistakes > 0 ? (
        <form action={startMistakesAttempt}><input type="hidden" name="topic" value={f.id} /><SubmitButton className="btn secondary small" pendingText="…">Retry {Math.min(f.mistakes, 20)}</SubmitButton></form>
      ) : <Link href={`/learn/${f.id}`} className="btn secondary small">Study</Link>}
    </li>
  );
}

export function FocusList({ list }: { list: Focus[] }) {
  const top = list.slice(0, 5), rest = list.slice(5);
  return (
    <>
      <ol className="pr-focus">{top.map((f, i) => <FocusRow key={f.id} f={f} n={i + 1} />)}</ol>
      {rest.length > 0 && (
        <details className="pr-more">
          <summary>{rest.length} more {rest.length === 1 ? 'topic' : 'topics'} under 80%</summary>
          <ol className="pr-focus" start={6}>{rest.map((f, i) => <FocusRow key={f.id} f={f} n={i + 6} />)}</ol>
        </details>
      )}
    </>
  );
}

// ---- Test score by week -------------------------------------------------------------------------------
export type Week = { label: string; pct: number | null; questions: number; tests: number };

export function Weeks({ weeks }: { weeks: Week[] }) {
  return (
    <div className="pr-weeks" role="img" aria-label={weeks.map((w) => `${w.label}: ${w.pct === null ? 'no tests' : `${w.pct}% over ${w.questions} questions`}`).join('; ')}>
      {weeks.map((w, i) => (
        <div key={i} className="pr-week">
          <span className="pr-week-v">{w.pct === null ? '' : `${w.pct}%`}</span>
          <span className="pr-week-track"><span className={`pr-week-bar ${toneOf(w.pct)}`} style={{ height: `${w.pct ?? 0}%` }} /></span>
          <span className="pr-week-l">{w.label}</span>
          <span className="pr-week-n">{w.questions ? w.questions : '–'}</span>
        </div>
      ))}
    </div>
  );
}

// ---- Milestones ---------------------------------------------------------------------------------------
export type Milestone = { name: string; unit: string; value: number; tiers: number[]; fmt?: (n: number) => string };

export function Milestones({ list }: { list: Milestone[] }) {
  return (
    <ul className="pr-miles">
      {list.map((m) => {
        const fmt = m.fmt ?? ((n: number) => n.toLocaleString('en-IN'));
        const done = m.tiers.filter((t) => m.value >= t).length;
        const next = m.tiers.find((t) => m.value < t);
        const prev = m.tiers.filter((t) => t <= m.value).at(-1) ?? 0;
        const pct = next ? Math.round((100 * (m.value - prev)) / (next - prev)) : 100;
        return (
          <li key={m.name} className="pr-mile">
            <div className="pr-mile-head"><b>{m.name}</b><span className="pr-mile-dots" aria-label={`${done} of ${m.tiers.length} reached`}>{m.tiers.map((t) => <i key={t} className={m.value >= t ? 'on' : ''} title={fmt(t)} />)}</span></div>
            <div className="pr-mile-bar"><span style={{ width: `${pct}%` }} /></div>
            <small>{next ? <><b>{fmt(m.value)}</b> of {fmt(next)} {m.unit} · {fmt(next - m.value)} to go</> : <>All {m.tiers.length} reached · {fmt(m.value)} {m.unit}</>}</small>
          </li>
        );
      })}
    </ul>
  );
}
