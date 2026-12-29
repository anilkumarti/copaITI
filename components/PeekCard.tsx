'use client';

import Link from 'next/link';
import { photoSrc, visualItem, visualSubject } from '@/lib/visulator';
import type { PeekRef } from '@/lib/visulator/peek';
import Drawing from '@/app/revise/visulator/Drawing';
import Viewer, { Photo, type ViewerImage } from '@/app/revise/visulator/Viewer';
import '@/app/revise/visulator/visulator.css';

// One Visulator concept, shortened for a pop-up: pictures, what it is, how to spot it, key facts and look-alikes.
export default function PeekCard({ subject, id, onOpen }: PeekRef & { onOpen: (r: PeekRef) => void }) {
  const s = visualSubject(subject);
  const it = s && visualItem(s, id);
  if (!s || !it) return <p className="pk-loading">This picture is not available.</p>;
  const images: ViewerImage[] = it.images.map((image) => image.kind === 'photo'
    ? { image, src: photoSrc(s.slug, image.file), small: photoSrc(s.slug, image.file, true) }
    : { image, drawing: <Drawing id={image.drawing} /> });
  const alike = (it.similar ?? []).map((x) => visualItem(s, x)).filter((x) => !!x);
  return (
    <div className="pk-card" key={`${subject}/${id}`}>
      <h2 className="pk-title">{it.title}{it.importance === 'high' && <span className="vz-imp high">Asked often</span>}</h2>
      <Viewer images={images} title={it.title} />
      <dl className="pk-facts">
        <div><dt>What it is</dt><dd>{it.what}</dd></div>
        <div><dt>How to spot it</dt><dd>{it.identify}</dd></div>
        <div><dt>Used for</dt><dd>{it.use}</dd></div>
      </dl>
      {it.facts.length > 0 && <ul className="pk-list">{it.facts.slice(0, 5).map((f) => <li key={f}>{f}</li>)}</ul>}
      {it.remember && <p className="pk-remember"><b>Remember:</b> {it.remember}</p>}
      {alike.length > 0 && (
        <div className="pk-alike">
          <span className="muted">Do not confuse with:</span>
          {alike.map((a) => (
            <button key={a.id} type="button" className="pk-chip" onClick={() => onOpen({ subject, id: a.id })}>
              <span className="pk-chip-pic">{a.images[0].kind === 'photo' ? <Photo src={photoSrc(s.slug, a.images[0].file, true)} alt="" /> : <span className="vz-mini-draw"><Drawing id={a.images[0].drawing} /></span>}</span>
              {a.title}
            </button>
          ))}
        </div>
      )}
      <Link href={`/revise/visulator/${s.slug}/${it.id}`} className="btn secondary pk-open">Open in Visulator →</Link>
    </div>
  );
}
