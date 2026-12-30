'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';
import { nextToastSlot } from '@/lib/toastQueue';

const COLORS = ['#f59e0b', '#2563eb', '#16a34a', '#dc2626', '#7c3aed', '#0ea5e9'];

// A short confetti burst and a small message, shown once per `id` on this device.
export default function Celebrate({ id, message, when = true }: { id: string; message: string; when?: boolean }) {
  const [show, setShow] = useState(false);
  const [pieces, setPieces] = useState<{ x: number; dx: number; d: number; delay: number; c: string; r: number }[]>([]);

  useEffect(() => {
    if (!when) return;
    try {
      const key = `copa:cele:${id}`;
      if (window.localStorage.getItem(key)) return;
      window.localStorage.setItem(key, '1');
    } catch { /* storage blocked: celebrate anyway */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      setPieces(Array.from({ length: 44 }, (_, i) => ({
        x: Math.random() * 100, dx: (Math.random() - 0.5) * 160, d: 2.2 + Math.random() * 1.6, delay: Math.random() * 0.5,
        c: COLORS[i % COLORS.length], r: Math.random() * 360,
      })));
    }
    let hide: ReturnType<typeof setTimeout> | undefined;
    const start = setTimeout(() => {
      setShow(true);
      hide = setTimeout(() => setShow(false), 4200);
    }, nextToastSlot(4200));
    return () => { clearTimeout(start); if (hide) clearTimeout(hide); };
  }, [id, when]);

  if (!show) return null;
  return (
    <>
      <div className="confetti" aria-hidden="true">
        {pieces.map((p, i) => (
          <span key={i} style={{ left: `${p.x}vw`, background: p.c, animationDuration: `${p.d}s`, animationDelay: `${p.delay}s`, ['--dx' as string]: `${p.dx}px`, transform: `rotate(${p.r}deg)` }} />
        ))}
      </div>
      <div className="cele-toast" role="status"><Icon name="trophy" size={20} /> {message}</div>
    </>
  );
}
