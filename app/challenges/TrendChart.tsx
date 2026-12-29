'use client';

import { useEffect, useRef, useState } from 'react';
import type { TrendPoint } from '@/lib/challengeInsights';

// Your score and your opponent's on each finished challenge, as a % of the marks. You blue, opponent amber,
// as on the comparison page. Hover or tap a column for both numbers; a table holds the same figures.
const H = 220, L = 40, R = 14, T = 14, B = 28;

export default function TrendChart({ points }: { points: TrendPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<SVGSVGElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  // Drawn at its real width, so text and dots keep their size on a phone and on a wide screen.
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = points.length;
  const x = (i: number) => (n === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + ((100 - v) * (H - T - B)) / 100;
  const path = (k: 'me' | 'them') => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}`).join('');
  const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const pick = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || !n) return;
    const sx = ((clientX - r.left) / r.width) * W;
    let best = 0;
    for (let i = 1; i < n; i++) if (Math.abs(x(i) - sx) < Math.abs(x(best) - sx)) best = i;
    setHover(best);
  };
  const h = hover !== null ? points[hover] : null;
  const leftPct = hover !== null ? (x(hover) / W) * 100 : 0;

  return (
    <div className="chi-trend">
      <div className="chi-legend" aria-hidden="true">
        <span><i className="me" />You</span><span><i className="them" />Opponent</span>
      </div>
      <div className="chi-plot" ref={wrap}>
        <svg
          ref={box} viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img"
          aria-label={`Your score and your opponent's on your last ${n} finished challenges. Table below.`}
          onPointerMove={(e) => pick(e.clientX)} onPointerDown={(e) => pick(e.clientX)} onPointerLeave={() => setHover(null)}
        >
          {[0, 50, 100].map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="chi-grid" />
              <text x={L - 8} y={y(v) + 4} textAnchor="end" className="chi-axis">{v}%</text>
            </g>
          ))}
          {n > 1 && <text x={L} y={H - 8} className="chi-axis">{day(points[0].date)}</text>}
          <text x={W - R} y={H - 8} textAnchor="end" className="chi-axis">{day(points[n - 1].date)}</text>
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="chi-cross" />}
          <path d={path('them')} className="chi-line them" />
          <path d={path('me')} className="chi-line me" />
          {points.map((p, i) => (
            <g key={p.id}>
              <circle cx={x(i)} cy={y(p.them)} r={hover === i ? 6 : 4.5} className="chi-dot them" />
              <circle cx={x(i)} cy={y(p.me)} r={hover === i ? 6 : 4.5} className="chi-dot me" />
            </g>
          ))}
        </svg>
        {h && (
          <div className={`chi-tip${leftPct > 60 ? ' flip' : ''}`} style={{ left: `${leftPct}%` }} role="status">
            <b>{h.title}</b>
            <small>{day(h.date)} · <span className={`chi-out ${h.out.toLowerCase()}`}>{h.out}</span></small>
            <span><i className="me" />You <b>{h.me}%</b></span>
            <span><i className="them" />Opponent <b>{h.them}%</b></span>
          </div>
        )}
      </div>
      <details className="chi-table">
        <summary>See as a table</summary>
        <table>
          <thead><tr><th>Challenge</th><th>Date</th><th>You</th><th>Opponent</th><th>Result</th></tr></thead>
          <tbody>
            {points.map((p) => <tr key={p.id}><td>{p.title}</td><td>{day(p.date)}</td><td>{p.me}%</td><td>{p.them}%</td><td>{p.out}</td></tr>)}
          </tbody>
        </table>
      </details>
    </div>
  );
}
