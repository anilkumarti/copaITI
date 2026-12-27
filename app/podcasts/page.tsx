import Link from 'next/link';
import PlayEpisode from '@/components/PlayEpisode';
import { byTitle, clock, minutes } from '@/lib/podcasts';
import { publishedEpisodes, type PublishedEpisode } from '@/lib/podcastsServer';
import { requireUser } from '@/lib/session';

export const metadata = { title: 'Podcasts' };

const episode = (p: PublishedEpisode) => ({ id: p.id, title: p.title, src: p.src, topicId: p.topicId, topicName: p.topicName, seconds: p.seconds });

// Audio of the notes, by subject. Playing carries on while the student moves around the app.
export default async function PodcastsPage() {
  await requireUser();
  const all = await publishedEpisodes();
  const going = all.filter((p) => !p.done && p.position >= 10);
  const bySubject = new Map<string, { name: string; order: number; list: PublishedEpisode[] }>();
  for (const p of all) {
    const k = p.subjectId ?? 'other';
    const g = bySubject.get(k) ?? { name: p.subjectName ?? 'Other', order: p.subjectOrder, list: [] };
    g.list.push(p);
    bySubject.set(k, g);
  }
  const groups = [...bySubject.values()].sort((a, b) => a.order - b.order);
  groups.forEach((g) => g.list.sort(byTitle));
  const heard = all.filter((p) => p.done).length;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link> › Podcasts</div>
          <h1>Podcasts</h1>
          <p className="lead">Listen to the notes on the bus or while you rest. Playing carries on while you use the rest of the app, and each episode starts again where you stopped.</p>
        </div>
      </div>

      {all.length === 0 ? (
        <div className="empty">No episodes yet. New ones appear here, and on each topic&rsquo;s notes page.</div>
      ) : (
        <>
          <p className="muted pod-count">{all.length} {all.length === 1 ? 'episode' : 'episodes'} · {heard} heard</p>
          {going.length > 0 && (
            <section className="card pod-going">
              <h2>Continue listening</h2>
              <ul className="pod-list">
                {going.slice(0, 3).map((p) => (
                  <li key={p.id} className="pod-item">
                    <div className="pod-item-text">
                      <b>{p.title}</b>
                      <small>{p.topicName} · stopped at {clock(p.position)}{p.seconds ? ` of ${clock(p.seconds)}` : ''}</small>
                      {p.seconds ? <span className="pod-progress" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * p.position) / p.seconds)}%` }} /></span> : null}
                    </div>
                    <PlayEpisode e={episode(p)} className="btn" label="Resume" />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {groups.map((g) => (
            <section key={g.name} className="card">
              <h2>{g.name}</h2>
              <ul className="pod-list">
                {g.list.map((p) => (
                  <li key={p.id} className={`pod-item${p.done ? ' done' : ''}`}>
                    <div className="pod-item-text">
                      <b>{p.title}</b>
                      <small>
                        {p.topicId ? <Link href={`/learn/${p.topicId}`}>{p.topicName}</Link> : p.topicName}
                        {p.seconds ? ` · ${minutes(p.seconds)}` : ''}
                        {p.done ? ' · ✓ heard' : ''}
                      </small>
                    </div>
                    <PlayEpisode e={episode(p)} done={p.done} label={p.done ? 'Again' : 'Listen'} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="muted pod-note">Made with AI from the notes, and checked before it goes up. If something sounds wrong, trust the written notes and tell us through &ldquo;Report&rdquo; on any question.</p>
        </>
      )}
    </>
  );
}
