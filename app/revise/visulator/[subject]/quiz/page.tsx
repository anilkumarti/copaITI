import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listQuery, photoSrc, SHOW_KEYS, visibleItems, visualSubject } from '@/lib/visulator';
import { getVisualMarks } from '@/lib/visulator/marks';
import { topicPack } from '@/lib/visulator/topics';
import { requireUser } from '@/lib/session';
import Drawing from '../../Drawing';
import Quiz, { type QuizCard } from '../../Quiz';
import '../../visulator.css';

type Props = { params: Promise<{ subject: string }>; searchParams: Promise<{ show?: string; section?: string; topic?: string }> };

export const metadata = { title: 'Quiz · Visulator' };

// "Name the part": photos from the student's list, each with four names to choose from.
export default async function VisualQuizPage(props: Props) {
  const [{ subject }, sp] = await Promise.all([props.params, props.searchParams]);
  const s = visualSubject(subject);
  if (!s) notFound();
  const user = await requireUser();
  const marks = await getVisualMarks(s.slug, user.id);
  const show = (SHOW_KEYS as readonly string[]).includes(sp.show ?? '') ? sp.show! : 'all';
  const pack = topicPack(sp.topic);
  const topic = pack?.slug ?? null;
  const section = !topic && s.sections.some((x) => x.slug === sp.section) ? sp.section! : null;
  // Reference charts (a table of ports, say) have no single thing to name, so the quiz leaves them out.
  const quizzable = (list: typeof s.items) => list.filter((i) => i.quiz !== false);
  let pool = quizzable(visibleItems(s, marks, show, section, topic));
  if (pool.length < 4) pool = quizzable(visibleItems(s, marks, 'all', section, topic));
  const q = listQuery({ show, section, topic });

  // Every concept can be a wrong choice; look-alikes and the same section are picked first.
  const cards: QuizCard[] = quizzable(s.items).map((i) => {
    const im = i.images[0];
    return {
      id: i.id, title: i.title, section: i.section, similar: i.similar ?? [], identify: i.identify,
      src: im.kind === 'photo' ? photoSrc(s.slug, im.file) : undefined,
      drawing: im.kind === 'drawing' ? <Drawing id={im.drawing} /> : undefined,
    };
  });
  const scope = pack ? pack.title : section ? s.sections.find((x) => x.slug === section)!.title : s.title;

  return (
    <>
      <div className="crumbs"><Link href={`/revise/visulator/${s.slug}${q}`}>Visulator</Link> › Quiz</div>
      <Quiz cards={cards} pool={pool.map((i) => i.id)} scope={scope} back={`/revise/visulator/${s.slug}${q}`} itemHref={`/revise/visulator/${s.slug}/`} />
    </>
  );
}
