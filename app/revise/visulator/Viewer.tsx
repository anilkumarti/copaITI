'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { VisualImage } from '@/lib/visulator/types';

// A photo that says plainly when its file is missing, instead of showing something else.
export function Photo({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className={`vz-missing ${className ?? ''}`}>Picture missing<small>{src}</small></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBroken(true)} />;
}

export type ViewerImage = { image: VisualImage; src?: string; small?: string; drawing?: ReactNode };

// The main picture of a concept, its other pictures as thumbnails, and a full-screen view with zoom.
export default function Viewer({ images, title }: { images: ViewerImage[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const closeRef = useRef<HTMLButtonElement>(null);
  const cur = images[i];
  const go = useCallback((d: number) => { setZoom(false); setI((x) => (x + d + images.length) % images.length); }, [images.length]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, go]);

  const body = (big: boolean) => cur.image.kind === 'photo'
    ? <Photo src={cur.src!} alt={cur.image.alt} className={big ? 'vz-big-img' : 'vz-main-img'} eager />
    : <div className={big ? 'vz-big-draw' : 'vz-main-draw'}>{cur.drawing}</div>;

  return (
    <div className="vz-viewer">
      <button type="button" className="vz-main" onClick={() => setOpen(true)} aria-label={`Enlarge picture: ${cur.image.alt}`}>
        {body(false)}
        <span className="vz-enlarge" aria-hidden="true">⤢ Enlarge</span>
      </button>
      {cur.image.caption && <p className="vz-caption">{cur.image.caption}</p>}
      {cur.image.kind === 'photo' && cur.image.credit.author !== undefined && (
        <p className="vz-credit">
          Photo: <a href={cur.image.credit.source} target="_blank" rel="noopener noreferrer">{cur.image.credit.author || 'Wikimedia Commons'}</a>, {cur.image.credit.licence}, via Wikimedia Commons
        </p>
      )}
      {images.length > 1 && (
        <div className="vz-thumbs" role="tablist" aria-label="Pictures">
          {images.map((im, k) => (
            <button key={k} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => { setI(k); setZoom(false); }} aria-label={`Picture ${k + 1}: ${im.image.alt}`}>
              {im.image.kind === 'photo' ? <Photo src={im.small!} alt="" /> : <span className="vz-thumb-draw">{im.drawing}</span>}
            </button>
          ))}
        </div>
      )}

      {open && createPortal(
        <div className="vz-lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={() => setOpen(false)}>
          <div className="vz-lb-bar" onClick={(e) => e.stopPropagation()}>
            <span>{title}{images.length > 1 ? ` · ${i + 1} of ${images.length}` : ''}</span>
            <span className="vz-lb-tools">
              {cur.image.kind === 'photo' && <button type="button" onClick={() => setZoom((z) => !z)}>{zoom ? 'Zoom out' : 'Zoom in'}</button>}
              <button type="button" ref={closeRef} onClick={() => setOpen(false)}>Close ✕</button>
            </span>
          </div>
          <div className={`vz-lb-stage${zoom ? ' zoomed' : ''}`} onClick={(e) => {
            e.stopPropagation();
            if (cur.image.kind !== 'photo') return;
            const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
            setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
            setZoom((z) => !z);
          }}>
            <div className="vz-lb-inner" style={{ transformOrigin: origin }}>{body(true)}</div>
          </div>
          {cur.image.caption && <p className="vz-lb-caption" onClick={(e) => e.stopPropagation()}>{cur.image.caption}</p>}
          {images.length > 1 && (
            <>
              <button type="button" className="vz-lb-nav prev" aria-label="Previous picture" onClick={(e) => { e.stopPropagation(); go(-1); }}>‹</button>
              <button type="button" className="vz-lb-nav next" aria-label="Next picture" onClick={(e) => { e.stopPropagation(); go(1); }}>›</button>
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}
