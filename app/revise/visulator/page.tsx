import Link from 'next/link';
import Icon from '@/components/Icon';
import { photoSrc, VISUAL_SUBJECTS, visualItem } from '@/lib/visulator';
import { getVisualMarks } from '@/lib/visulator/marks';
import { requireUser } from '@/lib/session';
import { Photo } from './Viewer';
import './visulator.css';

export const metadata = { title: 'Visulator' };

export default async function VisulatorPage() {
  const user = await requireUser();
  const marks = await Promise.all(VISUAL_SUBJECTS.map((s) => getVisualMarks(s.slug, user.id)));

  return (
    <>
      <div className="crumbs"><Link href="/revise">Revise</Link> › Visulator</div>
      <section className="vz-hero">
        <div>
          <h1><Icon name="eye" size={26} /> Visulator</h1>
          <p>Don’t just read what a part is. See it. Real photos of every port, cable and device in the syllabus, with how to recognise each one in a question or in the lab.</p>
        </div>
      </section>

      <div className="vz-subjects">
        {VISUAL_SUBJECTS.map((s, k) => {
          const total = s.items.length;
          const learned = s.items.filter((i) => marks[k][i.id]?.learned).length;
          const revise = s.items.filter((i) => marks[k][i.id]?.revise).length;
          const pct = Math.round((learned / total) * 100);
          const cover = visualItem(s, s.cover)!.images[0];
          return (
            <Link key={s.slug} href={`/revise/visulator/${s.slug}`} className="card vz-subject">
              <div className="vz-subject-img">{cover.kind === 'photo' && <Photo src={photoSrc(s.slug, cover.file)} alt={cover.alt} eager />}</div>
              <div className="vz-subject-body">
                <h2>{s.title}</h2>
                <p className="muted">{s.blurb}</p>
                <div className="vz-subject-stats">
                  <span><b>{total}</b> concepts</span>
                  <span><b>{learned}</b> learned</span>
                  {revise > 0 && <span><b>{revise}</b> to revise</span>}
                  <span><b>{s.sections.length}</b> sections</span>
                </div>
                <div className="vz-progress" aria-label={`${pct}% learned`}><span style={{ width: `${pct}%` }} /></div>
                <div className="vz-subject-foot"><span>{pct}% learned</span><span className="vz-go">{learned ? 'Continue' : 'Start'} →</span></div>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="muted vz-more">More subjects, such as Networking and Operating Systems, will be added here.</p>
    </>
  );
}
