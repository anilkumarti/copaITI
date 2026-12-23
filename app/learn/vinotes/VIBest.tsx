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

// The best practice score for a chapter, saved in this browser.
export default function VIBest({ slug }: { slug: string }) {
  const [best, setBest] = useState<number | null>(null);
  useEffect(() => {
    const b = readBest()[slug];
    if (typeof b === 'number') setBest(b);
  }, [slug]);
  if (best === null) return null;
  return <span className={`vin-pill ${best >= 80 ? 'good' : best >= 50 ? 'mid' : 'low'}`}>Best {best}%</span>;
}
