import Link from 'next/link';
import { isOptional, subjectMarks } from '@/lib/examWeights';
import { asLang, biText } from '@/lib/lang';
import { getTopics } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { evidenceMap, subjectExpected } from '@/lib/subjectExpected';
import { hubRows, hubSummary, HUB_FEW } from '@/lib/subjectsHub';
import { createClient } from '@/lib/supabase/server';
import HubGrid, { type HubCard } from './HubGrid';
import './performance.css';
import './hub.css';

export const metadata = { title: 'Performance' };

const round1 = (n: number) => Math.round(n * 10) / 10;

// The map: every practised subject by how much of its bank is covered (across) and how often it is right (up).
// Bubble size is the subject's share of the exam. Each bubble opens that subject; the cards below hold the same numbers.
function Map2({ cards, phone = false }: { cards: HubCard[]; phone?: boolean }) {
  const pts = cards.filter((c) => c.accuracy !== null && c.status !== 'new');
  // The phone map is drawn narrower, so its text stays readable instead of shrinking with the picture.
  const W = phone ? 360 : 640, H = phone ? 330 : 340, L = 40, R = 14, T = 16, B = 40;
  const x = (v: number) => L + (v / 100) * (W - L - R);
  const y = (v: number) => T + ((100 - v) / 100) * (H - T - B);
  const r = (w: number) => (phone ? 5 : 7) + Math.sqrt(Math.max(w, 0.5)) * (phone ? 2.2 : 3.2);
  // Name the biggest bubbles, each on whichever side is free; a name that would overlap another is left to the hover title.
  type Box = [number, number, number, number];
  const hit = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const taken: Box[] = [];
  for (const p of pts) taken.push([x(p.coverage ?? 0) - r(p.weight), y(p.accuracy ?? 0) - r(p.weight), x(p.coverage ?? 0) + r(p.weight), y(p.accuracy ?? 0) + r(p.weight)]);
  const labels = new Map<string, { x: number; anchor: 'start' | 'end' }>();
  for (const p of [...pts].sort((a, b) => b.weight - a.weight).slice(0, phone ? 5 : 9)) {
    const cx = x(p.coverage ?? 0), cy = y(p.accuracy ?? 0), rr = r(p.weight), w = p.short.length * 6.8;
    const sides: [Box, number, 'start' | 'end'][] = [[[cx + rr + 4, cy - 8, cx + rr + 6 + w, cy + 8], cx + rr + 5, 'start'], [[cx - rr - 6 - w, cy - 8, cx - rr - 4, cy + 8], cx - rr - 5, 'end']];
    const own: Box = [cx - rr, cy - rr, cx + rr, cy + rr];
    const ok = sides.find(([b]) => b[0] >= 0 && b[2] <= W && taken.every((t) => t === own || (t[0] === own[0] && t[1] === own[1]) || !hit(b, t)));
    if (ok) { taken.push(ok[0]); labels.set(p.id, { x: ok[1], anchor: ok[2] }); }
  }
  return (
    <svg className={`ph-map ${phone ? 'phone' : 'wide'}`} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Subjects by bank covered (across) and accuracy (up). Larger bubbles carry more marks.">
      <rect x={x(50)} y={y(100)} width={x(100) - x(50)} height={y(70) - y(100)} className="ph-q good" />
      <rect x={x(0)} y={y(70)} width={x(50) - x(0)} height={y(0) - y(70)} className="ph-q bad" />
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className="ph-grid" />
          <text x={L - 8} y={y(g) + 4} textAnchor="end" className="ph-axis">{g}%</text>
          <text x={x(g)} y={H - B + 18} textAnchor="middle" className="ph-axis">{g}%</text>
        </g>
      ))}
      <line x1={x(50)} x2={x(50)} y1={y(100)} y2={y(0)} className="ph-split" />
      <line x1={L} x2={W - R} y1={y(70)} y2={y(70)} className="ph-split" />
      <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" className="ph-axis-t">Question bank covered →</text>
      <text transform={`translate(12 ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle" className="ph-axis-t">Accuracy →</text>
      {[...pts].sort((a, b) => b.weight - a.weight).map((p) => {
        const cx = x(p.coverage ?? 0), cy = y(p.accuracy ?? 0), rr = r(p.weight);
        const lab = labels.get(p.id);
        return (
          <a key={p.id} href={`/performance/${p.slug}`} className={`ph-pt ${p.status}`}>
            <title>{`${p.name}: ${p.accuracy}% right, ${p.coverage}% of the bank covered, about ${round1(p.weight)} marks in the exam`}</title>
            <circle cx={cx} cy={cy} r={rr} />
            {lab && <text x={lab.x} y={cy + 4} textAnchor={lab.anchor}>{p.short}</text>}
          </a>
        );
      })}
    </svg>
  );
}

export default async function PerformanceHub() {
  await requireUser();
  const [topics, profile, { data: evidence }] = await Promise.all([getTopics(), getProfile(), createClient().rpc('forecast_data')]);
  const language = asLang(profile?.language);
  const focus = profile?.focus_subjects ?? [];
  const ev = evidenceMap(evidence);

  const bySubject = new Map<string, { id: string; slug: string; name_en: string; topics: { id: string; slug: string; name_en: string }[] }>();
  for (const t of topics) {
    const s = bySubject.get(t.subject_slug) ?? { id: t.subject_id, slug: t.subject_slug, name_en: t.subject_en, topics: [] };
    s.topics.push({ id: t.topic_id, slug: t.topic_slug, name_en: t.name_en });
    bySubject.set(t.subject_slug, s);
  }
  const rows = hubRows(topics, (slug) => {
    const s = bySubject.get(slug);
    return s ? subjectExpected(s, s.topics, ev) : null;
  }, isOptional);
  const sum = hubSummary(rows);

  const cards: HubCard[] = rows.map((r) => {
    const name = biText(r.name_en, r.name_hi, language);
    const weight = r.expected?.max ?? subjectMarks(r.slug);
    return {
      id: r.id, slug: r.slug, name, short: name.replace(/\s*\(.*\)$/, '').replace(/ and .*/, ''), track: r.track, current: focus.includes(r.id),
      status: r.status, accuracy: r.accuracy, answered: r.answered, coverage: r.coverage, seen: r.seen, available: r.available,
      topics: r.topics, untouched: r.untouched, weak: r.weak, got: r.expected?.got ?? null, weight: round1(weight),
      toGain: r.expected ? r.toGain : round1(weight),
    };
  });

  const part = (track: 'trade' | 'non_trade') => {
    const list = cards.filter((c) => c.track === track);
    return { got: round1(list.reduce((n, c) => n + (c.got ?? 0), 0)), max: round1(list.reduce((n, c) => n + c.weight, 0)) };
  };
  const trade = part('trade'), general = part('non_trade');
  const got = round1(trade.got + general.got), max = round1(trade.max + general.max);
  const toWin = round1(max - got);
  const wins = [...cards].sort((a, b) => b.toGain - a.toGain).slice(0, 3);
  const scored = cards.some((c) => c.got !== null);
  const pct = (a: number, b: number) => (b ? Math.max(0, Math.min(100, Math.round((100 * a) / b))) : 0);
  const C = 2 * Math.PI * 52;

  return (
    <div className="ph">
      <div className="ph-head">
        <div>
          <div className="crumbs"><Link href="/progress">Progress</Link> › Performance</div>
          <h1>Performance</h1>
          <p>Where your marks are now, and where the next ones are easiest to win.</p>
        </div>
      </div>

      <section className="ph-hero" aria-labelledby="ph-score">
        <span className="ph-blob a" aria-hidden="true" /><span className="ph-blob b" aria-hidden="true" />
        <div className="ph-hero-card">
          <div className="ph-gauge">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="52" className="ph-gauge-track" />
              <circle cx="60" cy="60" r="52" className="ph-gauge-fill" strokeDasharray={`${(pct(got, max) / 100) * C} ${C}`} transform="rotate(-90 60 60)" />
            </svg>
            <div className="ph-gauge-text"><b>{scored ? `≈${Math.round(got)}` : '–'}</b><span>of {Math.round(max)}</span></div>
          </div>
          <div className="ph-hero-main">
            <span className="ph-eyebrow">Expected score, from your practice</span>
            <h2 id="ph-score">{scored ? <>About <b>{Math.round(got)}</b> marks out of {Math.round(max)}</> : 'Practise a few topics to see your expected score'}</h2>
            <p>{scored ? <>About <b>{Math.round(toWin)}</b> more marks are there to win. The biggest chances are below.</> : 'Each subject needs some answers before it counts.'}</p>
            <div className="ph-split">
              {[['Trade', trade, 'trade'], ['General', general, 'general']].map(([label, p, cls]) => {
                const v = p as { got: number; max: number };
                return (
                  <div key={label as string} className={`ph-split-row ${cls}`}>
                    <span className="ph-split-name">{label as string}</span>
                    <span className="ph-split-bar" aria-hidden="true"><i style={{ width: `${pct(v.got, v.max)}%` }} /></span>
                    <span className="ph-split-n"><b>≈{Math.round(v.got)}</b> / {Math.round(v.max)}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="ph-facts">
            <div><b>{sum.coverage}%</b><span>of the bank covered</span><small>{sum.never.toLocaleString('en-IN')} questions never tried</small></div>
            <div><b>{sum.practised}<small> / {sum.subjects}</small></b><span>subjects practised</span><small>{sum.subjects - sum.practised > 0 ? `${sum.subjects - sum.practised} not started` : 'all started'}</small></div>
            <div><b>{cards.reduce((n, c) => n + c.weak, 0)}</b><span>weak topics</span><small>below 60% right</small></div>
          </div>
        </div>
      </section>

      <section className="ph-section" aria-labelledby="ph-wins">
        <div className="ph-title-row"><h2 id="ph-wins">Biggest wins</h2><span>Where the most marks are still open</span></div>
        <div className="ph-wins">
          {wins.map((w, i) => (
            <div key={w.id} className="ph-win">
              <span className="ph-win-rank">{i + 1}</span>
              <div className="ph-win-top">
                <b>{w.name}</b>
                <span className="ph-gain">+{Math.round(w.toGain * 10) / 10} marks</span>
              </div>
              <p>
                {w.status === 'new'
                  ? w.answered === 0 && w.seen === 0 ? `Not started yet. Worth about ${Math.round(w.weight)} marks in the exam.` : `Too few answers yet (${w.answered}). Worth about ${Math.round(w.weight)} marks.`
                  : `${w.accuracy}% right · ${w.coverage}% of the bank covered${w.weak ? ` · ${w.weak} weak ${w.weak === 1 ? 'topic' : 'topics'}` : ''}.`}
              </p>
              <div className="ph-win-actions">
                <Link href={`/practice/${w.id}`} className="btn">Practise</Link>
                <Link href={`/performance/${w.slug}`} className="btn secondary">See analysis</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="ph-section" aria-labelledby="ph-map">
        <div className="ph-title-row"><h2 id="ph-map">Subject map</h2><span>Bigger bubbles carry more marks. Tap one to open it.</span></div>
        <div className="card ph-map-card">
          {cards.some((c) => c.status !== 'new') ? <><Map2 cards={cards} /><Map2 cards={cards} phone /></> : <div className="empty">The map fills in after {HUB_FEW} answers in a subject.</div>}
          <p className="ph-map-read">Aim for the green corner, top right: high accuracy and most of the bank covered. Bubbles in the red corner, bottom left, need the most work.</p>
          <div className="ph-legend" aria-hidden="true">
            <span><i className="strong" />Strong, 80%+</span><span><i className="average" />Average, 60–79%</span><span><i className="weak" />Weak, under 60%</span>
          </div>
        </div>
      </section>

      <section className="ph-section" aria-labelledby="ph-all">
        <div className="ph-title-row"><h2 id="ph-all">All subjects</h2><span>Open one for its topics, mistakes and an AI study plan</span></div>
        <HubGrid cards={cards} />
      </section>

      <details className="ph-how">
        <summary>How these numbers are worked out</summary>
        <p>
          Expected marks use the same method as the Score forecast on <Link href="/dashboard">Home</Link>, for each subject on its own, from practice only.
          A subject with no answers counts as 0 of its share. Accuracy counts every answer, repeats included; the bank covered counts different questions answered at least once.
          A topic is weak below 60% right with 10 or more answers. A subject gets a status after {HUB_FEW} answers.
        </p>
      </details>
    </div>
  );
}
