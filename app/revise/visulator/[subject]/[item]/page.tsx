import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { listQuery, photoSrc, SHOW_KEYS, visibleItems, visualItem, visualSubject } from '@/lib/visulator';
import { getVisualMarks, NO_MARK } from '@/lib/visulator/marks';
import { topicPack } from '@/lib/visulator/topics';
import { requireUser } from '@/lib/session';
import Drawing from '../../Drawing';
import KeyNav from '../../KeyNav';
import MarkButtons from '../../MarkButtons';
import Viewer, { Photo } from '../../Viewer';
import '../../visulator.css';

type Props = { params: Promise<{ subject: string; item: string }>; searchParams: Promise<{ show?: string; section?: string; topic?: string }> };

export async function generateMetadata(props: Props) {
  const { subject, item } = await props.params;
  const s = visualSubject(subject);
  const i = s && visualItem(s, item);
  return { title: i ? `${i.title} · Visulator` : 'Visulator' };
}

export default async function VisualItemPage(props: Props) {
  const [{ subject, item }, sp] = await Promise.all([props.params, props.searchParams]);
  const s = visualSubject(subject);
  const it = s && visualItem(s, item);
  if (!s || !it) notFound();
  const user = await requireUser();
  const marks = await getVisualMarks(s.slug, user.id);

  // Previous and next follow the list the student came from (filter, section or topic), and always include this item.
  const show = (SHOW_KEYS as readonly string[]).includes(sp.show ?? '') ? sp.show! : 'all';
  const topic = topicPack(sp.topic)?.slug ?? null;
  const section = !topic && s.sections.some((x) => x.slug === sp.section) ? sp.section! : null;
  let list = visibleItems(s, marks, show, section, topic);
  if (!list.some((x) => x.id === it.id)) list = visibleItems(s, marks, 'all', section, topic);
  if (!list.some((x) => x.id === it.id)) list = visibleItems(s, marks, 'all', it.section);
  const at = list.findIndex((x) => x.id === it.id);
  const prev = list[(at - 1 + list.length) % list.length];
  const next = list[(at + 1) % list.length];
  const q = listQuery({ show, section, topic });
  const back = `/revise/visulator/${s.slug}${q}`;
  const url = (id: string) => `/revise/visulator/${s.slug}/${id}${q}`;

  const similar = (it.similar ?? []).map((id) => visualItem(s, id)).filter((x): x is NonNullable<typeof x> => !!x);
  const compare = s.compare.filter((c) => c.items.includes(it.id));
  const images = it.images.map((image) => image.kind === 'photo'
    ? { image, src: photoSrc(s.slug, image.file), small: photoSrc(s.slug, image.file, true) }
    : { image, drawing: <Drawing id={image.drawing} /> });
  const key = it.facts.slice(0, 3);
  const rest = it.facts.slice(3);

  return (
    <>
      <KeyNav prev={url(prev.id)} next={url(next.id)} />
      <div className="crumbs"><Link href={back}>Visulator</Link> › {s.sections.find((x) => x.slug === it.section)!.title}</div>
      <div className="vz-item">
        <div className="vz-item-media">
          <Viewer images={images} title={it.title} />
        </div>
        <article className="vz-item-text">
          <div className="vz-item-top">
            <span className="muted">{at + 1} of {list.length}</span>
            {it.importance === 'high' && <span className="vz-imp high">Asked often</span>}
          </div>
          <h1>{it.title}</h1>
          <p className="vz-spot"><b><Icon name="eye" size={17} /> Spot it</b>{it.identify}</p>
          <ul className="vz-facts-short">{key.map((f) => <li key={f}>{f}</li>)}</ul>
          {it.remember && <p className="vz-remember"><b>Remember:</b> {it.remember}</p>}
          <MarkButtons key={it.id} subject={s.slug} item={it.id} initial={marks[it.id] ?? NO_MARK} />
          <details className="vz-more-info">
            <summary>What it is and where it is used</summary>
            <p><b>What it is.</b> {it.what}</p>
            <p><b>Where it is used.</b> {it.use}</p>
            {rest.length > 0 && <ul>{rest.map((f) => <li key={f}>{f}</li>)}</ul>}
          </details>
        </article>
      </div>

      <nav className="vz-prevnext" aria-label="More photos">
        <Link href={url(prev.id)} className="card"><span className="muted">‹ Previous <kbd>←</kbd></span><b>{prev.title}</b></Link>
        <Link href={url(next.id)} className="card"><span className="muted">Next <kbd>→</kbd> ›</span><b>{next.title}</b></Link>
      </nav>

      {(similar.length > 0 || compare.length > 0) && (
        <section className="vz-alikes">
          <h2><Icon name="columns" size={19} /> Don’t mix it up with</h2>
          <div className="vz-alike-row">
            {compare.map((c) => (
              <Link key={c.slug} href={`/revise/visulator/${s.slug}/compare/${c.slug}`} className="vz-alike cmp">
                <span className="vz-alike-cmp"><Icon name="columns" size={18} /> Side by side</span>
                <b>{c.title}</b>
              </Link>
            ))}
            {similar.map((x) => {
              const im = x.images[0];
              return (
                <Link key={x.id} href={`/revise/visulator/${s.slug}/${x.id}`} className="vz-alike one">
                  <span className="vz-alike-thumbs">{im.kind === 'photo' ? <Photo src={photoSrc(s.slug, im.file, true)} alt="" /> : <span className="vz-mini-draw"><Drawing id={im.drawing} /></span>}</span>
                  <b>{x.title}</b>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
