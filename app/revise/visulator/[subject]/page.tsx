import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { listQuery, photoSrc, SHOW_KEYS, visibleItems, visualSubject } from '@/lib/visulator';
import { getVisualMarks, NO_MARK } from '@/lib/visulator/marks';
import { topicPack } from '@/lib/visulator/topics';
import { requireUser } from '@/lib/session';
import Drawing from '../Drawing';
import { Photo } from '../Viewer';
import '../visulator.css';

const SHOWS = [
  { key: 'all', label: 'All' },
  { key: 'unlearned', label: 'Not learned' },
  { key: 'saved', label: 'Saved' },
] as const;

type Props = { params: Promise<{ subject: string }>; searchParams: Promise<{ show?: string; section?: string; topic?: string }> };

export async function generateMetadata(props: Props) {
  const s = visualSubject((await props.params).subject);
  return { title: s ? `${s.title} · Visulator` : 'Visulator' };
}

export default async function VisualSubjectPage(props: Props) {
  const [{ subject }, sp] = await Promise.all([props.params, props.searchParams]);
  const s = visualSubject(subject);
  if (!s) notFound();
  const user = await requireUser();
  const marks = await getVisualMarks(s.slug, user.id);
  const show = (SHOW_KEYS as readonly string[]).includes(sp.show ?? '') ? sp.show! : 'all';
  const pack = topicPack(sp.topic);
  const topic = pack?.slug ?? null;
  const section = !topic && s.sections.some((x) => x.slug === sp.section) ? sp.section! : null;

  const total = s.items.length;
  const learned = s.items.filter((i) => marks[i.id]?.learned).length;
  const scope = visibleItems(s, marks, 'all', section, topic);
  const scopeLearned = scope.filter((i) => marks[i.id]?.learned).length;
  const items = visibleItems(s, marks, show, section, topic);
  const count = (key: string) => visibleItems(s, marks, key, section, topic).length;
  const here = (o: { show?: string; section?: string | null; topic?: string | null }) =>
    `/revise/visulator/${s.slug}${listQuery({ show: o.show ?? show, section: o.section === undefined ? section : o.section, topic: o.topic === undefined ? topic : o.topic })}`;
  const q = listQuery({ show, section, topic });
  const ids = new Set(scope.map((i) => i.id));
  const lookAlikes = s.compare.filter((c) => c.items.some((id) => ids.has(id)));
  const sec = section ? s.sections.find((x) => x.slug === section) : null;

  return (
    <>
      <div className="crumbs"><Link href="/revise">Revise</Link> › <Link href="/revise/visulator">Visulator</Link> › {s.title}</div>
      <section className="vz-top">
        <div className="vz-top-text">
          <h1><Icon name="eye" size={24} /> Visulator</h1>
          <p className="muted">{s.title}: {total} {s.slug === 'hardware' ? 'real photos' : 'photos and diagrams'}. Spot each one the way a question shows it.</p>
          <div className="vz-meter" aria-label={`${learned} of ${total} learned`}>
            <span className="vz-progress"><span style={{ width: `${Math.round((100 * learned) / total)}%` }} /></span>
            <b>{learned}</b><span className="muted">of {total} learned</span>
          </div>
        </div>
        <Link href={`/revise/visulator/${s.slug}/quiz${q}`} className="btn vz-quiz-btn">
          <Icon name="puzzle" size={20} />
          <span><b>Quiz me</b><small>{pack ? pack.title : sec ? sec.title : 'Name the part from its photo'}</small></span>
        </Link>
      </section>

      {pack && (
        <div className="vz-topic">
          <span><Icon name="bookmark" size={16} /> Photos for your topic <b>{pack.title}</b> · {scopeLearned} of {scope.length} learned</span>
          <Link href={here({ topic: null })}>Show all {total}</Link>
        </div>
      )}

      {!pack && (
        <nav className="vz-sections" aria-label="Sections">
          <Link href={here({ section: null })} className={!section ? 'on' : ''}>All</Link>
          {s.sections.map((x) => (
            <Link key={x.slug} href={here({ section: x.slug })} className={section === x.slug ? 'on' : ''}><Icon name={x.icon} size={15} />{x.title}</Link>
          ))}
        </nav>
      )}

      <div className="vz-seg" role="group" aria-label="Show">
        {SHOWS.map((x) => (
          <Link key={x.key} href={here({ show: x.key })} className={show === x.key ? 'on' : ''} aria-current={show === x.key ? 'true' : undefined}>
            {x.label} <span>{count(x.key)}</span>
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="card vz-empty">
          <p>{show === 'unlearned' ? 'You have learned everything here. 🎉' : show === 'saved' ? 'Nothing saved yet. Tap “Save” on any photo to keep it here.' : 'Nothing to show.'}</p>
          <Link href={here({ show: 'all' })} className="btn secondary">Show all</Link>
        </div>
      ) : (
        <div className="vz-wall">
          {items.map((i) => {
            const m = marks[i.id] ?? NO_MARK;
            const img = i.images[0];
            return (
              <Link key={i.id} href={`/revise/visulator/${s.slug}/${i.id}${q}`} className={`vz-shot${m.learned ? ' learned' : ''}`}>
                <span className="vz-shot-img">{img.kind === 'photo' ? <Photo src={photoSrc(s.slug, img.file, true)} alt={img.alt} /> : <Drawing id={img.drawing} />}</span>
                <span className="vz-shot-name">{i.title}</span>
                {(m.learned || m.revise || m.starred) && (
                  <span className="vz-shot-marks">
                    {m.learned && <span className="learned" title="Learned"><Icon name="check" size={13} /></span>}
                    {(m.revise || m.starred) && <span className="saved" title="Saved"><Icon name="bookmark" size={12} filled /></span>}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}

      {lookAlikes.length > 0 && (
        <section className="vz-alikes">
          <h2><Icon name="columns" size={19} /> Look-alikes <span className="muted">easy to mix up</span></h2>
          <div className="vz-alike-row">
            {lookAlikes.map((c) => (
              <Link key={c.slug} href={`/revise/visulator/${s.slug}/compare/${c.slug}`} className="vz-alike">
                <span className="vz-alike-thumbs">
                  {c.items.slice(0, 4).map((id) => {
                    const im = s.items.find((x) => x.id === id)!.images[0];
                    return im.kind === 'photo' ? <Photo key={id} src={photoSrc(s.slug, im.file, true)} alt="" /> : <span key={id} className="vz-mini-draw"><Drawing id={im.drawing} /></span>;
                  })}
                </span>
                <b>{c.title}</b>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
