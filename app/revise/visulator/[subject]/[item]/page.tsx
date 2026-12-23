import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { IMPORTANCE_LABEL, photoSrc, SHOW_KEYS, visibleItems, visualItem, visualSubject } from '@/lib/visulator';
import { getVisualMarks, NO_MARK } from '@/lib/visulator/marks';
import { requireUser } from '@/lib/session';
import Drawing from '../../Drawing';
import MarkButtons from '../../MarkButtons';
import Viewer, { Photo } from '../../Viewer';
import '../../visulator.css';

type Props = { params: Promise<{ subject: string; item: string }>; searchParams: Promise<{ show?: string; section?: string }> };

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

  // Previous and next follow the list the student came from (filter and section), and always include this item.
  const show = (SHOW_KEYS as readonly string[]).includes(sp.show ?? '') ? sp.show! : 'all';
  const section = s.sections.some((x) => x.slug === sp.section) ? sp.section! : null;
  let list = visibleItems(s, marks, show, section);
  if (!list.some((x) => x.id === it.id)) list = visibleItems(s, marks, 'all', section ?? it.section);
  const at = list.findIndex((x) => x.id === it.id);
  const prev = list[(at - 1 + list.length) % list.length];
  const next = list[(at + 1) % list.length];
  const q = show !== 'all' || section ? `?${new URLSearchParams({ ...(show !== 'all' ? { show } : {}), ...(section ? { section } : {}) })}` : '';
  const back = `/revise/visulator/${s.slug}${q}`;

  const sec = s.sections.find((x) => x.slug === it.section)!;
  const similar = (it.similar ?? []).map((id) => visualItem(s, id)).filter((x): x is NonNullable<typeof x> => !!x);
  const compare = s.compare.filter((c) => c.items.includes(it.id));
  const images = it.images.map((image) => image.kind === 'photo'
    ? { image, src: photoSrc(s.slug, image.file), small: photoSrc(s.slug, image.file, true) }
    : { image, drawing: <Drawing id={image.drawing} /> });

  return (
    <>
      <div className="crumbs"><Link href="/revise/visulator">Visulator</Link> › <Link href={back}>{s.title}</Link> › {sec.title}</div>
      <div className="vz-item">
        <div className="vz-item-media">
          <Viewer images={images} title={it.title} />
        </div>
        <article className="vz-item-text">
          <div className="vz-item-top">
            <span className={`vz-imp ${it.importance}`}>{IMPORTANCE_LABEL[it.importance]} importance</span>
            <span className="muted">{at + 1} of {list.length}</span>
          </div>
          <h1>{it.title}</h1>
          <MarkButtons key={it.id} subject={s.slug} item={it.id} initial={marks[it.id] ?? NO_MARK} />
          <dl className="vz-facts">
            <div><dt><Icon name="bulb" size={17} /> What is it?</dt><dd>{it.what}</dd></div>
            <div><dt><Icon name="eye" size={17} /> How to identify</dt><dd>{it.identify}</dd></div>
            <div><dt><Icon name="globe" size={17} /> Real-world use</dt><dd>{it.use}</dd></div>
            <div>
              <dt><Icon name="star" size={17} /> Exam facts</dt>
              <dd><ul>{it.facts.map((f) => <li key={f}>{f}</li>)}</ul></dd>
            </div>
          </dl>
          {it.remember && <p className="vz-remember"><b>Remember:</b> {it.remember}</p>}
        </article>
      </div>

      <nav className="vz-prevnext" aria-label="More concepts">
        <Link href={`/revise/visulator/${s.slug}/${prev.id}${q}`} className="card"><span className="muted">‹ Previous</span><b>{prev.title}</b></Link>
        <Link href={back} className="card vz-pn-all"><Icon name="columns" size={18} /> All</Link>
        <Link href={`/revise/visulator/${s.slug}/${next.id}${q}`} className="card"><span className="muted">Next ›</span><b>{next.title}</b></Link>
      </nav>

      {(similar.length > 0 || compare.length > 0) && (
        <section className="vz-similar">
          <div className="vz-section-head"><h2>Looks similar — don’t mix them up</h2></div>
          {compare.length > 0 && (
            <div className="vz-compare-links">
              {compare.map((c) => <Link key={c.slug} href={`/revise/visulator/${s.slug}/compare/${c.slug}`} className="vz-chip"><Icon name="columns" size={15} /> Compare: {c.title}</Link>)}
            </div>
          )}
          <div className="vz-grid small">
            {similar.map((x) => {
              const im = x.images[0];
              return (
                <Link key={x.id} href={`/revise/visulator/${s.slug}/${x.id}`} className="card vz-tile">
                  <div className="vz-tile-img">{im.kind === 'photo' ? <Photo src={photoSrc(s.slug, im.file, true)} alt={im.alt} /> : <Drawing id={im.drawing} />}</div>
                  <div className="vz-tile-body"><b>{x.title}</b></div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
