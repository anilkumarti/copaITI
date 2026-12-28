import Link from 'next/link';
import Icon from '@/components/Icon';
import { photoSrc, VISUAL_SUBJECTS } from '@/lib/visulator';
import { getVisualMarks } from '@/lib/visulator/marks';
import { requireUser } from '@/lib/session';
import Drawing from './Drawing';
import { Photo } from './Viewer';
import './visulator.css';

export const metadata = { title: 'Visulator' };

// The Visulator's subjects: Hardware (real photos) and Networking (photos and diagrams), with each one's progress.
export default async function VisulatorPage() {
  const user = await requireUser();
  const subjects = await Promise.all(VISUAL_SUBJECTS.map(async (s) => {
    const marks = await getVisualMarks(s.slug, user.id);
    return { s, learned: s.items.filter((i) => marks[i.id]?.learned).length };
  }));

  return (
    <>
      <div className="crumbs"><Link href="/revise">Revise</Link> › Visulator</div>
      <section className="vz-top">
        <div className="vz-top-text">
          <h1><Icon name="eye" size={24} /> Visulator</h1>
          <p className="muted">Learn by seeing: every part and idea as a picture, with how to spot it the way a question shows it.</p>
        </div>
      </section>
      <div className="vz-subjects">
        {subjects.map(({ s, learned }) => {
          const cover = s.items.find((i) => i.id === s.cover)!.images[0];
          const pct = Math.round((100 * learned) / s.items.length);
          return (
            <Link key={s.slug} href={`/revise/visulator/${s.slug}`} className="card vz-subject">
              <span className="vz-subject-img">{cover.kind === 'photo' ? <Photo src={photoSrc(s.slug, cover.file, true)} alt="" /> : <Drawing id={cover.drawing} />}</span>
              <span className="vz-subject-text">
                <b>{s.title}</b>
                <small className="muted">{s.blurb}</small>
                <span className="vz-subject-meta">{s.items.length} {s.slug === 'hardware' ? 'photos' : 'pictures'} · {s.sections.length} sections</span>
                <span className="vz-progress" aria-label={`${learned} of ${s.items.length} learned`}><span style={{ width: `${pct}%` }} /></span>
                <small className="muted">{learned} of {s.items.length} learned</small>
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
