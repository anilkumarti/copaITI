import Link from 'next/link';
import DriveAudio from '@/components/DriveAudio';
import { AUDIO_LESSONS, lessonsInSubject } from '@/lib/audioLessons';
import { bySubject, getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';

export const metadata = { title: 'Podcasts' };

// Every audio lesson, by subject, in part order. The audio plays from Google Drive.
export default async function PodcastsPage() {
  await requireUser();
  const subjects = bySubject(await getTopics());
  const groups = subjects
    .map((s) => ({ s, lessons: lessonsInSubject(s.slug) }))
    .filter((g) => g.lessons.length > 0);
  const topicOf = (subjectSlug: string, topicSlug: string | null) =>
    subjects.find((s) => s.slug === subjectSlug)?.topics.find((t) => t.topic_slug === topicSlug);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link> › Podcasts</div>
          <h1>Podcasts</h1>
          <p className="lead">Audio lessons to listen to on the bus or while you rest. Tap Listen to play. If the player does not load, use Open in Drive.</p>
        </div>
      </div>

      {AUDIO_LESSONS.length === 0 && <div className="empty">No audio lessons yet.</div>}
      {groups.map(({ s, lessons }) => (
        <section key={s.id} className="card">
          <div className="card-head"><h2>{s.name_en}</h2><span className="hint">{lessons.length} parts</span></div>
          <div className="da-group">
            {lessons.map((l) => {
              const t = topicOf(l.subject, l.topic);
              return (
                <div key={l.id}>
                  <DriveAudio lesson={l} />
                  {t && <p className="da-topic">With the notes: <Link href={`/learn/${t.topic_id}`}>{t.name_en}</Link></p>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <p className="muted da-note">Made with AI from the notes. If something sounds wrong, trust the written notes.</p>
    </>
  );
}
