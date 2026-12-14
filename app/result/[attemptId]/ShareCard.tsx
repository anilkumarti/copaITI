'use client';

import { useState } from 'react';

export default function ShareCard({ score, total, streak, daily }: { score: number; total: number; streak: number; daily: boolean }) {
  const [copied, setCopied] = useState(false);
  const img = `/api/share?s=${score}&t=${total}&k=${streak}${daily ? '&d=1' : ''}`;
  const text = `I scored ${score}/${total} on the ${daily ? 'daily challenge' : 'practice test'} on COPA ITI Prep${streak > 1 ? ` (${streak}-day streak)` : ''}. Try it for the MP ITI Training Officer (COPA) exam:`;
  const site = typeof window !== 'undefined' ? window.location.origin : '';
  const nativeShare = async () => {
    try {
      const blob = await (await fetch(img)).blob();
      const file = new File([blob], 'my-score.png', { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `${text} ${site}` });
      else await navigator.share({ text, url: site });
    } catch {
      /* cancelled */
    }
  };
  return (
    <div className="card share-card">
      <div className="card-head"><h2>Share your score</h2></div>
      <div className="share-preview">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img} alt={`Score card: ${score} out of ${total}`} width={300} height={300} loading="lazy" decoding="async" />
      </div>
      <div className="share-actions">
        {typeof navigator !== 'undefined' && 'share' in navigator && <button className="btn" type="button" onClick={nativeShare}>Share</button>}
        <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${site}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a className="btn secondary" href={img} download="my-score.png">Save image</a>
        <button className="btn secondary" type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${text} ${site}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } }}>{copied ? 'Copied' : 'Copy text'}</button>
      </div>
    </div>
  );
}
