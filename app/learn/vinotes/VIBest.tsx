'use client';

import { useEffect, useState } from 'react';

export const VI_BEST_KEY = 'copa-vi-best';

export function readBest(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(VI_BEST_KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

// The best practice score for a chapter, saved in this browser. "bar" shows it as a progress bar.
export default function VIBest({ slug, bar = false }: { slug: string; bar?: boolean }) {
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => {
    const b = readBest()[slug];
    if (typeof b === 'number') setBest(b);
  }, [slug]);
  const tone = best === null ? '' : best >= 80 ? 'good' : best >= 50 ? 'mid' : 'low';
  if (bar) {
    return (
      <span className={`vin-best ${tone}`}>
        <span className="vin-best-label"><span>{best === null ? 'Not practised yet' : 'Best score'}</span>{best !== null && <b>{best}%</b>}</span>
        <span className="vin-best-track" aria-hidden="true"><span style={{ width: `${best ?? 0}%` }} /></span>
      </span>
    );
  }
  if (best === null) return null;
  return <span className={`vin-pill ${tone}`}>Best {best}%</span>;
}
