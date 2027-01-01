'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import './lbchart.css';

export type DailyRow = { rank: number; name: string; is_me: boolean; day: string | null; answered: number; correct: number };
type Student = { key: string; rank: number; name: string; isMe: boolean; base: { n: number; c: number }; days: Map<string, { n: number; c: number }> };
type Metric = 'daily' | 'overall' | 'perday' | 'attempted';

// Series colours, in a fixed order. "You" always gets the first; others take the first free one when picked,
// and keep it while they stay picked, so a colour never jumps to another student.
const COLORS = ['#2563eb', '#ea580c', '#0d9488', '#9333ea', '#db2777', '#65a30d'];
const MAX = COLORS.length;
const RANGES = [7, 30, 90] as const;
const METRICS: { id: Metric; label: string }[] = [
  { id: 'daily', label: 'Daily accuracy' },
  { id: 'overall', label: 'Overall accuracy' },
  { id: 'perday', label: 'Questions per day' },
  { id: 'attempted', label: 'Total attempted' },
  // Attempted is a running total: a per-day line drops to 0 on every day off and turns into a saw.
];

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const label = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const pct = (c: number, n: number) => (n ? Math.round((100 * c) / n) : null);
const niceMax = (v: number) => {
  if (v <= 20) return 20;
  const step = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 4, 6, 8, 10]) if (m * step >= v) return m * step;
  return 10 * step;
};

/** Accuracy or questions attempted per day for the students the viewer picks, one line each. */
export default function CompareChart({ rows, today }: { rows: DailyRow[]; today: string }) {
  const students = useMemo(() => {
    const m = new Map<string, Student>();
    for (const r of rows) {
      const key = `${r.rank}|${r.name}`;
      let s = m.get(key);
      if (!s) m.set(key, (s = { key, rank: r.rank, name: r.name, isMe: r.is_me, base: { n: 0, c: 0 }, days: new Map() }));
      if (r.day) s.days.set(r.day, { n: r.answered, c: r.correct });
      else s.base = { n: r.answered, c: r.correct };
    }
    return [...m.values()].sort((a, b) => a.rank - b.rank);
  }, [rows]);

  // Start with you and the two students ranked highest after you.
  const [picked, setPicked] = useState<Record<string, string>>(() => {
    const me = students.find((s) => s.isMe);
    const first = [...(me ? [me] : []), ...students.filter((s) => !s.isMe).slice(0, me ? 2 : 3)];
    return Object.fromEntries(first.map((s, i) => [s.key, COLORS[i]]));
  });
  const [metric, setMetric] = useState<Metric>('daily');
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const [hot, setHot] = useState<number | null>(null);

  const toggle = (s: Student) => setPicked((p) => {
    if (p[s.key]) { const { [s.key]: _, ...rest } = p; return rest; }
    const used = new Set(Object.values(p));
    const free = COLORS.find((c) => !used.has(c));
    return free ? { ...p, [s.key]: free } : p;
  });

  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // All 90 days are walked for the overall line, so a 7-day view still starts from the real running total.
  const span = 90;
  const allDays = useMemo(() => Array.from({ length: span }, (_, i) => addDays(today, i - span + 1)), [today]);
  const days = allDays.slice(span - range);
  const dayName = (d: string) => (d === today ? 'Today' : d === addDays(today, -1) ? 'Yesterday' : label(d));

  const shown = students.filter((s) => picked[s.key]);
  const series = shown.map((s) => {
    let n = s.base.n, c = s.base.c;
    const overall: (number | null)[] = [], daily: (number | null)[] = [], total: number[] = [], dn: number[] = [];
    for (const d of allDays) {
      const v = s.days.get(d);
      n += v?.n ?? 0; c += v?.c ?? 0;
      overall.push(pct(c, n));
      daily.push(v ? pct(v.c, v.n) : null);
      total.push(n);
      dn.push(v?.n ?? 0);
    }
    const cut = <T,>(a: T[]) => a.slice(span - range);
    const vals: (number | null)[] = metric === 'daily' ? cut(daily) : metric === 'overall' ? cut(overall) : metric === 'perday' ? cut(dn) : cut(total);
    return { s, color: picked[s.key], vals, n: cut(dn), daily: cut(daily), overall: cut(overall) };
  });

  const isPct = metric === 'daily' || metric === 'overall';
  const bars = metric === 'perday';
  const maxY = isPct ? 100 : niceMax(Math.max(1, ...series.flatMap((x) => x.vals.map((v) => v ?? 0))));
  const narrow = W < 520;
  const direct = series.length <= 4 && !bars;
  const H = narrow ? 240 : 280, left = 42, right = direct ? (narrow ? 78 : 104) : 14, top = 14, bottom = 28;
  const slot = (W - left - right) / days.length;
  const x = (i: number) => bars ? left + slot * (i + 0.5) : (days.length === 1 ? (left + W - right) / 2 : left + 6 + (i * (W - left - right - 12)) / (days.length - 1));
  const y = (v: number) => top + ((maxY - v) / maxY) * (H - top - bottom);
  const grid = isPct ? [0, 25, 50, 75, 100] : [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * maxY));
  const fmt = (v: number | null) => (v === null ? '–' : isPct ? `${v}%` : `${v}`);

  // Date labels: about 6, never overlapping.
  const every = Math.max(1, Math.ceil(days.length / (narrow ? 4 : 7)));
  const ticks = days.map((_, i) => i).filter((i) => (days.length - 1 - i) % every === 0);

  // End labels at each line's last value, nudged apart so they never sit on each other.
  const ends = series
    .map((sr) => { const i = sr.vals.map((v, k) => (v === null ? -1 : k)).filter((k) => k >= 0).pop(); return i === undefined ? null : { sr, i, v: sr.vals[i] as number, yy: y(sr.vals[i] as number) }; })
    .filter((e): e is NonNullable<typeof e> => !!e)
    .sort((a, b) => a.yy - b.yy);
  for (let k = 1; k < ends.length; k++) if (ends[k].yy - ends[k - 1].yy < 15) ends[k].yy = ends[k - 1].yy + 15;
  // Then push back up from the bottom, so the last label stays inside the chart.
  for (let k = ends.length - 1; k >= 0; k--) {
    const limit = k === ends.length - 1 ? H - bottom : ends[k + 1].yy - 15;
    if (ends[k].yy > limit) ends[k].yy = limit;
  }

  const pickIndex = (clientX: number) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    let best = 0;
    days.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i; });
    setHot(best);
  };

  const short = (name: string) => { const w = name.split(' ')[0]; return w.length > 10 ? `${w.slice(0, 9)}…` : w; };
  const tipLeft = hot === null ? 0 : Math.min(Math.max((x(hot) / W) * 100, 18), 82);
  const emptyWindow = series.length > 0 && series.every((sr) => sr.n.every((k) => k === 0)) && metric !== 'overall';

  if (students.length === 0) return null;
  return (
    <div className="card lbc">
      <div className="card-head"><h2>Compare progress</h2><span className="hint">Pick up to {MAX} students</span></div>

      <div className="lbc-controls">
        <div className="seg" role="group" aria-label="What to show">
          {METRICS.map((m) => <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>{m.label}</button>)}
        </div>
        <div className="seg" role="group" aria-label="Days to show">
          {RANGES.map((r) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{r} days</button>)}
        </div>
      </div>

      <div className="lbc-people" role="group" aria-label="Students to compare">
        {students.map((s) => {
          const c = picked[s.key];
          const full = !c && Object.keys(picked).length >= MAX;
          return (
            <button key={s.key} type="button" className="lbc-chip" aria-pressed={!!c} disabled={full} onClick={() => toggle(s)} title={full ? `Remove someone first: at most ${MAX}` : undefined}>
              <i style={c ? { background: c, borderColor: c } : undefined} />
              <span className="lbc-rank">#{s.rank}</span>{s.name}{s.isMe && <b> (you)</b>}
            </button>
          );
        })}
      </div>

      {series.length === 0 ? (
        <div className="empty">Pick a student above to draw their line.</div>
      ) : (
        <div className="lbc-plot" ref={box} onPointerMove={(e) => pickIndex(e.clientX)} onPointerDown={(e) => pickIndex(e.clientX)} onPointerLeave={() => setHot(null)}>
          <svg className="lbc-svg" viewBox={`0 0 ${W} ${H}`} role="img"
            aria-label={`${METRICS.find((m) => m.id === metric)!.label} over the last ${range} days for ${series.map((sr) => `${sr.s.name}, latest ${fmt([...sr.vals].reverse().find((v) => v !== null) ?? null)}`).join('; ')}`}>
            {grid.map((g) => (
              <g key={g}>
                <line x1={left} x2={W - right} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeWidth="1" />
                <text x={left - 8} y={y(g) + 4} fontSize="11" fill="var(--muted)" textAnchor="end">{isPct ? `${g}%` : g}</text>
              </g>
            ))}
            {ticks.map((i) => <text key={i} x={x(i)} y={H - 8} fontSize="11" fill="var(--muted)" textAnchor="middle">{dayName(days[i])}</text>)}
            {hot !== null && bars && <rect x={x(hot) - slot / 2} y={top} width={slot} height={H - top - bottom} fill="var(--muted)" fillOpacity="0.1" />}
            {bars && (() => {
              // One bar per student per day, side by side, with a 1px gap; a count on top when there is room.
              const group = slot * (range === 90 ? 0.9 : 0.72);
              const bw = Math.max(1, group / series.length - (series.length > 1 ? 1 : 0));
              return series.map((sr, k) => sr.vals.map((v, i) => {
                if (!v) return null;
                const bx = x(i) - group / 2 + k * (group / series.length);
                const by = y(v), base = y(0), r = Math.min(3, bw / 2, base - by);
                return (
                  <g key={`${sr.s.key}-${i}`}>
                    <path d={`M${bx},${base} V${by + r} Q${bx},${by} ${bx + r},${by} H${bx + bw - r} Q${bx + bw},${by} ${bx + bw},${by + r} V${base} Z`} fill={sr.color} fillOpacity={hot === null || hot === i ? 1 : 0.55} />
                    {bw >= 18 && <text x={bx + bw / 2} y={by - 4} fontSize="10.5" fill="var(--text)" textAnchor="middle">{v}</text>}
                  </g>
                );
              }));
            })()}
            {hot !== null && !bars && <line x1={x(hot)} x2={x(hot)} y1={top} y2={H - bottom} stroke="var(--muted)" strokeOpacity="0.5" strokeWidth="1" />}
            {!bars && series.map((sr) => {
              const pts = sr.vals.map((v, i) => (v === null ? null : `${x(i)},${y(v)}`)).filter(Boolean).join(' ');
              return (
                <g key={sr.s.key}>
                  <polyline points={pts} fill="none" stroke={sr.color} strokeWidth={sr.s.isMe ? 2.5 : 2} strokeLinejoin="round" strokeLinecap="round" />
                  {metric === 'daily' && sr.vals.map((v, i) => v !== null && (
                    <circle key={i} cx={x(i)} cy={y(v)} r={hot === i ? 5 : range === 90 ? 2.5 : 3.5} fill={sr.n[i] < 10 ? 'var(--card, #fff)' : sr.color} stroke={sr.color} strokeWidth="1.5" />
                  ))}
                  {metric !== 'daily' && hot !== null && sr.vals[hot] !== null && (
                    <circle cx={x(hot)} cy={y(sr.vals[hot] as number)} r="4.5" fill={sr.color} stroke="var(--card, #fff)" strokeWidth="2" />
                  )}
                </g>
              );
            })}
            {direct && ends.map((e) => (
              <text key={e.sr.s.key} x={W - right + 8} y={e.yy + 4} fontSize="12" fill="var(--text)">
                <tspan fontWeight="700">{fmt(e.v)}</tspan> {e.sr.s.isMe ? 'You' : short(e.sr.s.name)}
              </text>
            ))}
          </svg>
          {emptyWindow && <div className="lbc-none">No answers from these students in the last {range} days.</div>}
          {hot !== null && (
            <div className={`lbc-tip${narrow ? ' below' : ''}`} style={narrow ? undefined : { left: `${tipLeft}%` }} role="status">
              <b>{dayName(days[hot])}</b>
              {[...series].sort((a, b) => (b.vals[hot] ?? -1) - (a.vals[hot] ?? -1)).map((sr) => (
                <span key={sr.s.key} className="lbc-tip-row">
                  <i style={{ background: sr.color }} />
                  <span className="lbc-tip-name">{sr.s.isMe ? 'You' : sr.s.name}</span>
                  <b>{fmt(sr.vals[hot])}</b>
                  <small className="muted">{metric === 'daily' ? (sr.n[hot] ? `of ${sr.n[hot]}` : 'no answers') : metric === 'perday' ? (sr.n[hot] ? `${sr.daily[hot]}% right` : 'no answers') : metric === 'attempted' ? (sr.n[hot] ? `+${sr.n[hot]} that day` : 'none that day') : sr.n[hot] ? `that day ${fmt(sr.daily[hot])}` : 'no answers'}</small>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      <p className="muted lbc-note">
        {metric === 'daily' && 'Accuracy of the answers given that day (India time). Hollow dots are days with under 10 answers, so one question moves them a lot. Days with no answers are skipped.'}
        {metric === 'overall' && 'Lifetime accuracy up to each day: every answer ever given, right or wrong, the same way the ranking counts it.'}
        {metric === 'perday' && 'Questions answered on each day (India time), one bar per student. Hover or tap a day to see the counts and how many were right.'}
        {metric === 'attempted' && 'Total questions answered so far, in submitted tests and practice sets. A steeper line means more questions that day; hover to see the day\'s count.'}
      </p>
    </div>
  );
}
