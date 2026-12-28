import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReadAloud from '@/components/ReadAloud';
import { NoteBody, NoteToc, noteSpeech } from '@/lib/noteMarkdown';
import { getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { viChapter, viSectionId } from '@/lib/vinotes';
import VIPractice from '../VIPractice';
import '../vinotes.css';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  return { title: `${viChapter(slug)?.title ?? 'Chapter'} · VInotes` };
}

// One VInotes chapter: practice questions on top, then the notes with contents and Read Aloud.
export default async function VIChapterPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  await requireUser();
  const c = viChapter(slug);
  if (!c) notFound();
  const topics = await getTopics();
  const linked = c.topics.flatMap((key) => {
    const t = topics.find((x) => `${x.subject_slug}/${x.topic_slug}` === key);
    return t ? [{ id: t.topic_id, name: t.name_en, hue: subjectStyle(t.subject_slug).hue }] : [];
  });
  const sections = Object.fromEntries(c.questions.map((q) => [q.section, viSectionId(c.notes, q.section) ?? '']));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link> › <Link href="/learn/vinotes">VInotes</Link></div>
          <h1>{c.title}</h1>
          {linked.length > 0 && (
            <div className="vin-topics">
              <span className="muted">Syllabus topics:</span>
              {linked.map((t) => <Link key={t.id} href={`/learn/${t.id}`} className="vin-topic" style={{ ['--h' as string]: t.hue }}>{t.name}</Link>)}
            </div>
          )}
        </div>
      </div>

      <details className="card vin-syllabus">
        <summary>What this chapter covers ({c.syllabus.length} syllabus points)</summary>
        <ul>{c.syllabus.map((s) => <li key={s}>{s}</li>)}</ul>
      </details>

      <VIPractice slug={c.slug} questions={c.questions} sections={sections} />

      <h2 className="vin-notes-head">Notes</h2>
      <ReadAloud segments={noteSpeech(c.notes)} containerId="note-reader" title="Listen to these notes" resumeKey={`vinote-${c.slug}`} />
      <NoteToc text={c.notes} />
      <div className="card vin-notes" id="note-reader"><NoteBody text={c.notes} reader explore={{ topic: c.title }} /></div>
      <p><Link href="/learn/vinotes" className="btn secondary">All VInotes chapters</Link></p>
    </>
  );
}
