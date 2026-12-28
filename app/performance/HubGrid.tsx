'use client';

import Link from 'next/link';
import { useState } from 'react';

export type HubCard = {
  id: string; slug: string; name: string; short: string; track: 'trade' | 'non_trade'; current: boolean;
  status: 'new' | 'weak' | 'average' | 'strong';
  accuracy: number | null; answered: number; coverage: number | null; seen: number; available: number;
  topics: number; untouched: number; weak: number;
  got: number | null; weight: number; toGain: number;
};

const STATUS = { strong: 'Strong', average: 'Average', weak: 'Weak', new: 'Too few answers' } as const;
const SORTS = [['gain', 'Marks to win'], ['acc', 'Accuracy'], ['cover', 'Coverage'], ['name', 'A–Z']] as const;
type Sort = (typeof SORTS)[number][0];
type Filter = 'all' | 'trade' | 'general' | 'weak' | 'new';

// Every subject as a card, with a filter and a sort. Each card opens the subject's own performance page.
export default function HubGrid({ cards }: { cards: HubCard[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('gain');
  const count = (f: Filter) => cards.filter((c) => keep(c, f)).length;
  const shown = cards.filter((c) => keep(c, filter)).sort((a, b) => {
    if (sort === 'acc') return (a.accuracy ?? 101) - (b.accuracy ?? 101);
    if (sort === 'cover') return (a.coverage ?? 0) - (b.coverage ?? 0);
    if (sort === 'name') return a.name.localeCompare(b.name);
    return b.toGain - a.toGain;
  });
  const filters: [Filter, string][] = [['all', 'All'], ['trade', 'Trade'], ['general', 'General'], ['weak', 'Need work'], ['new', 'Not started']];

  return (
    <div className="ph-grid-wrap">
      <div className="ph-controls">
        <div className="ph-filters" role="group" aria-label="Show">
          {filters.map(([f, label]) => count(f) > 0 || f === 'all' ? (
            <button key={f} type="button" className={filter === f ? 'on' : ''} aria-pressed={filter === f} onClick={() => setFilter(f)}>{label} <small>{count(f)}</small></button>
          ) : null)}
        </div>
        <label className="ph-sort">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            {SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="ph-cards">
        {shown.map((c) => (
          <Link key={c.id} href={`/performance/${c.slug}`} className={`ph-card ${c.status}`}>
            <span className="ph-card-top">
              <b>{c.name}</b>
              <span className={`ph-status ${c.status}`}>{STATUS[c.status]}</span>
            </span>
            <span className="ph-card-tags">
              <span>{c.track === 'trade' ? 'Trade' : 'General'}</span>
              {c.current && <span className="now">Studying</span>}
              <span>{c.topics} {c.topics === 1 ? 'topic' : 'topics'}{c.untouched ? ` · ${c.untouched} not started` : ''}</span>
            </span>
            <span className="ph-marks">
              <span className="ph-marks-n"><b>{c.got !== null ? `≈${c.got}` : '0'}</b> of ≈{c.weight} marks</span>
              <span className="ph-marks-bar" aria-hidden="true"><i style={{ width: `${c.weight ? Math.min(100, (100 * (c.got ?? 0)) / c.weight) : 0}%` }} /></span>
            </span>
            <span className="ph-card-stats">
              <span><small>Accuracy</small><b>{c.accuracy === null ? '–' : `${c.accuracy}%`}</b></span>
              <span><small>Covered</small><b>{c.coverage === null ? '–' : `${c.coverage}%`}</b></span>
              <span><small>Weak topics</small><b className={c.weak ? 'bad' : ''}>{c.weak || '–'}</b></span>
            </span>
            <span className="ph-card-go">Open analysis <span aria-hidden="true">→</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function keep(c: HubCard, f: Filter): boolean {
  if (f === 'trade') return c.track === 'trade';
  if (f === 'general') return c.track !== 'trade';
  if (f === 'weak') return c.status === 'weak' || c.weak > 0;
  if (f === 'new') return c.answered === 0 && c.seen === 0;
  return true;
}
