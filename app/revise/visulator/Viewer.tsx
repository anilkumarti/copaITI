'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { PhotoLabels, VisualImage } from '@/lib/visulator/types';

// A photo that says plainly when its file is missing, instead of showing something else.
export function Photo({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [broken, setBroken] = useState(false);
  if (broken) return <div className={`vz-missing ${className ?? ''}`}>Picture missing<small>{src}</small></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBroken(true)} />;
}

// A photo with numbered parts drawn over it. The box takes the photo's exact shape, so the marks stay on their parts at any size.
function Labelled({ src, alt, labels, show, hi, big }: { src: string; alt: string; labels: PhotoLabels; show: boolean; hi: number | null; big?: boolean }) {
  return (
    <div className={`vz-pic${big ? ' big' : ''}`}>
      <div className="vz-fit" style={{ '--r': labels.ratio } as CSSProperties}>
        <Photo src={src} alt={alt} className="vz-fit-img" eager />
        {show && labels.marks.map((m, k) => (
          <span key={k} className={`vz-pin${hi === k ? ' hi' : ''}`} style={{ left: `${m[0]}%`, top: `${m[1]}%` }} aria-hidden="true">{m[3] ?? k + 1}</span>
        ))}
      </div>
    </div>
  );
}

// The key to the marks: hovering or tapping a part lights up its mark on the photo.
function Legend({ labels, show, setShow, hi, setHi, dark }: { labels: PhotoLabels; show: boolean; setShow: (f: (v: boolean) => boolean) => void; hi: number | null; setHi: (k: number | null) => void; dark?: boolean }) {
  return (
    <div className={`vz-legend${dark ? ' dark' : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className="vz-legend-head">
        <strong>Parts in this photo</strong>
        <button type="button" onClick={() => setShow((v) => !v)} aria-pressed={show}>{show ? 'Hide labels' : 'Show labels'}</button>
      </div>
      {show && (
        <ol>
          {labels.marks.map((m, k) => (
            <li key={k}>
              <button type="button" className={hi === k ? 'on' : ''} aria-pressed={hi === k}
                onMouseEnter={() => setHi(k)} onMouseLeave={() => setHi(null)} onFocus={() => setHi(k)} onBlur={() => setHi(null)}
                onClick={() => setHi(hi === k ? null : k)}>
                <span className="vz-key">{m[3] ?? k + 1}</span>{m[2]}
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export type ViewerImage = { image: VisualImage; src?: string; small?: string; drawing?: ReactNode };

// The main picture of a concept, its other pictures as thumbnails, and a full-screen view with zoom.
export default function Viewer({ images, title }: { images: ViewerImage[]; title: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [show, setShow] = useState(true);
  const [hi, setHi] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const cur = images[i];
  const go = useCallback((d: number) => { setZoom(false); setHi(null); setI((x) => (x + d + images.length) % images.length); }, [images.length]);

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

  const labels = cur.image.kind === 'photo' ? cur.image.labels : undefined;
  const body = (big: boolean) => cur.image.kind === 'photo'
    ? labels ? <Labelled src={cur.src!} alt={cur.image.alt} labels={labels} show={show} hi={hi} big={big} /> : <Photo src={cur.src!} alt={cur.image.alt} className={big ? 'vz-big-img' : 'vz-main-img'} eager />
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
      {labels && <Legend labels={labels} show={show} setShow={setShow} hi={hi} setHi={setHi} />}
      {images.length > 1 && (
        <div className="vz-thumbs" role="tablist" aria-label="Pictures">
          {images.map((im, k) => (
            <button key={k} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => { setI(k); setZoom(false); setHi(null); }} aria-label={`Picture ${k + 1}: ${im.image.alt}`}>
              {im.image.kind === 'photo' ? <Photo src={im.small!} alt="" /> : <span className="vz-thumb-draw">{im.drawing}</span>}
            </button>
          ))}
        </div>
      )}

      {open && createPortal(
        <div className={`vz-lightbox${labels ? ' has-legend' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={() => setOpen(false)}>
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
          <div className="vz-lb-foot">
            {cur.image.caption && <p className="vz-lb-caption" onClick={(e) => e.stopPropagation()}>{cur.image.caption}</p>}
          </div>
          {labels && <Legend labels={labels} show={show} setShow={setShow} hi={hi} setHi={setHi} dark />}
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
