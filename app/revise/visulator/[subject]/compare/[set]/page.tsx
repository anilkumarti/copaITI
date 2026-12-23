import Link from 'next/link';
import { notFound } from 'next/navigation';
import { photoSrc, visualItem, visualSubject } from '@/lib/visulator';
import { requireUser } from '@/lib/session';
import Drawing from '../../../Drawing';
import { Photo } from '../../../Viewer';
import '../../../visulator.css';

type Props = { params: Promise<{ subject: string; set: string }> };

export async function generateMetadata(props: Props) {
  const { subject, set } = await props.params;
  const c = visualSubject(subject)?.compare.find((x) => x.slug === set);
  return { title: c ? `Compare: ${c.title}` : 'Compare' };
}

// Look-alike concepts side by side: picture, how to identify, use and the key facts.
export default async function ComparePage(props: Props) {
  const { subject, set } = await props.params;
  const s = visualSubject(subject);
  const c = s?.compare.find((x) => x.slug === set);
  if (!s || !c) notFound();
  await requireUser();
  const items = c.items.map((id) => visualItem(s, id)!);
  const i = s.compare.indexOf(c);
  const next = s.compare[(i + 1) % s.compare.length];

  return (
    <>
      <div className="crumbs"><Link href="/revise/visulator">Visulator</Link> › <Link href={`/revise/visulator/${s.slug}`}>{s.title}</Link> › Compare</div>
      <div className="page-head"><div><h1>{c.title}</h1><div className="sub">{c.note} Swipe sideways on a phone.</div></div></div>
      <div className="vz-compare" style={{ ['--n' as string]: items.length }}>
        {items.map((it) => {
          const im = it.images[0];
          return (
            <article key={it.id} className="card vz-col">
              <Link href={`/revise/visulator/${s.slug}/${it.id}`} className="vz-col-img">
                {im.kind === 'photo' ? <Photo src={photoSrc(s.slug, im.file)} alt={im.alt} /> : <Drawing id={im.drawing} />}
              </Link>
              <h2><Link href={`/revise/visulator/${s.slug}/${it.id}`}>{it.title}</Link></h2>
              <h3>How to identify</h3>
              <p>{it.identify}</p>
              <h3>Used for</h3>
              <p>{it.use}</p>
              <h3>Key facts</h3>
              <ul>{it.facts.slice(0, 3).map((f) => <li key={f}>{f}</li>)}</ul>
              {it.remember && <p className="vz-remember"><b>Remember:</b> {it.remember}</p>}
            </article>
          );
        })}
      </div>
      <div className="vz-compare-next">
        <Link href={`/revise/visulator/${s.slug}`} className="btn secondary">All of {s.title}</Link>
        <Link href={`/revise/visulator/${s.slug}/compare/${next.slug}`} className="btn">Next: {next.title} →</Link>
      </div>
    </>
  );
}
