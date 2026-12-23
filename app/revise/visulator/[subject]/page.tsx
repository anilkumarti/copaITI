import Link from 'next/link';
import { notFound } from 'next/navigation';
import Icon from '@/components/Icon';
import { IMPORTANCE_LABEL, photoSrc, visibleItems, visualSubject } from '@/lib/visulator';
import { getVisualMarks, NO_MARK } from '@/lib/visulator/marks';
import { requireUser } from '@/lib/session';
import Drawing from '../Drawing';
import { Photo } from '../Viewer';
import '../visulator.css';

const SHOWS = [
  { key: 'all', label: 'All' },
  { key: 'unlearned', label: 'Not learned' },
  { key: 'revise', label: 'Revise later' },
  { key: 'starred', label: 'Bookmarked' },
  { key: 'high', label: 'High importance' },
] as const;

export async function generateMetadata(props: { params: Promise<{ subject: string }> }) {
  const s = visualSubject((await props.params).subject);
  return { title: s ? `${s.title} · Visulator` : 'Visulator' };
}

export default async function VisualSubjectPage(props: { params: Promise<{ subject: string }>; searchParams: Promise<{ show?: string; section?: string }> }) {
  const [{ subject }, sp] = await Promise.all([props.params, props.searchParams]);
  const s = visualSubject(subject);
  if (!s) notFound();
  const user = await requireUser();
  const marks = await getVisualMarks(s.slug, user.id);
  const show = SHOWS.some((x) => x.key === sp.show) ? sp.show! : 'all';
  const section = s.sections.some((x) => x.slug === sp.section) ? sp.section! : null;

  const total = s.items.length;
  const learned = s.items.filter((i) => marks[i.id]?.learned).length;
  const pct = Math.round((learned / total) * 100);
  const count = (key: string) => visibleItems(s, marks, key, section).length;
  const items = visibleItems(s, marks, show, section);
  const href = (o: { show?: string; section?: string | null }) => {
    const q = new URLSearchParams();
    const sh = o.show ?? show; const se = o.section === undefined ? section : o.section;
    if (sh !== 'all') q.set('show', sh);
    if (se) q.set('section', se);
    const qs = q.toString();
    return `/revise/visulator/${s.slug}${qs ? `?${qs}` : ''}`;
  };

  return (
    <>
      <div className="crumbs"><Link href="/revise">Revise</Link> › <Link href="/revise/visulator">Visulator</Link> › {s.title}</div>
      <section className="vz-head card">
        <div>
          <h1>{s.title}</h1>
          <p className="muted">{s.blurb}</p>
        </div>
        <div className="vz-head-progress">
          <div className="vz-ring" style={{ ['--p' as string]: `${pct}` }}><b>{pct}%</b></div>
          <span className="muted">{learned} of {total} learned</span>
        </div>
      </section>

      <nav className="vz-sections" aria-label="Sections">
        <Link href={href({ section: null })} className={!section ? 'on' : ''}>All sections <span>{total}</span></Link>
        {s.sections.map((x) => {
          const n = s.items.filter((i) => i.section === x.slug).length;
          const l = s.items.filter((i) => i.section === x.slug && marks[i.id]?.learned).length;
          return (
            <Link key={x.slug} href={href({ section: x.slug })} className={section === x.slug ? 'on' : ''}>
              <Icon name={x.icon} size={16} />{x.title} <span>{l}/{n}</span>
            </Link>
          );
        })}
      </nav>

      <div className="vz-filters" role="group" aria-label="Show">
        {SHOWS.map((x) => (
          <Link key={x.key} href={href({ show: x.key })} className={`vz-chip${show === x.key ? ' on' : ''}`} aria-current={show === x.key ? 'true' : undefined}>
            {x.label} <span>{count(x.key)}</span>
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="card vz-empty">
          <p>{show === 'unlearned' ? 'You have learned everything here. 🎉' : show === 'revise' ? 'Nothing is marked “Revise later” yet.' : show === 'starred' ? 'No bookmarks yet. Tap “Bookmark” on any concept.' : 'Nothing to show.'}</p>
          <Link href={href({ show: 'all' })} className="btn secondary">Show all</Link>
        </div>
      ) : (
        <div className="vz-grid">
          {items.map((i) => {
            const m = marks[i.id] ?? NO_MARK;
            const img = i.images[0];
            const q = show !== 'all' || section ? `?${new URLSearchParams({ ...(show !== 'all' ? { show } : {}), ...(section ? { section } : {}) })}` : '';
            return (
              <Link key={i.id} href={`/revise/visulator/${s.slug}/${i.id}${q}`} className={`card vz-tile${m.learned ? ' learned' : ''}`}>
                <div className="vz-tile-img">
                  {img.kind === 'photo' ? <Photo src={photoSrc(s.slug, img.file, true)} alt={img.alt} /> : <Drawing id={img.drawing} />}
                  <span className={`vz-imp ${i.importance}`}>{IMPORTANCE_LABEL[i.importance]}</span>
                </div>
                <div className="vz-tile-body">
                  <b>{i.title}</b>
                  <span className="vz-tile-marks">
                    {m.learned && <span className="vz-badge learned"><Icon name="check" size={13} /> Learned</span>}
                    {m.revise && <span className="vz-badge revise"><Icon name="repeat" size={13} /> Revise</span>}
                    {m.starred && <span className="vz-badge starred"><Icon name="bookmark" size={13} filled /></span>}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <section className="vz-compare-list">
        <div className="vz-section-head"><h2><Icon name="columns" size={20} /> Compare side by side</h2><span className="muted">Parts that are easy to confuse</span></div>
        <div className="vz-compare-grid">
          {s.compare.map((c) => (
            <Link key={c.slug} href={`/revise/visulator/${s.slug}/compare/${c.slug}`} className="card vz-compare-card">
              <span className="vz-compare-thumbs">
                {c.items.slice(0, 4).map((id) => {
                  const im = s.items.find((x) => x.id === id)!.images[0];
                  return im.kind === 'photo' ? <Photo key={id} src={photoSrc(s.slug, im.file, true)} alt="" /> : <span key={id} className="vz-mini-draw"><Drawing id={im.drawing} /></span>;
                })}
              </span>
              <b>{c.title}</b>
              <span className="muted">{c.note}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
