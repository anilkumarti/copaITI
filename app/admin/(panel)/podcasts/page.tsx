import { minutes } from '@/lib/podcasts';
import { audioUrl } from '@/lib/podcastsServer';
import { createClient } from '@/lib/supabase/server';
import { EpisodeRow, SyncBox, type AdminEpisode, type TopicOption } from './PodcastAdmin';

export const metadata = { title: 'Podcasts' };
export const maxDuration = 60; // copying audio from Drive can take a while

type Row = { id: string; drive_id: string; title: string; topic_id: string | null; storage_path: string | null; bytes: number | null; seconds: number | null; status: string; error: string | null; added_at: string };

// Podcasts of the notes: audio dropped in Drive, copied here, published per episode.
export default async function PodcastsAdminPage() {
  const supabase = createClient();
  const [{ data: rows }, { data: topics }, { data: subjects }, { data: plays }] = await Promise.all([
    supabase.from('podcasts').select('id, drive_id, title, topic_id, storage_path, bytes, seconds, status, error, added_at').order('added_at', { ascending: false }).order('title'),
    supabase.from('topics').select('id, name_en, subject_id, sort_order').order('sort_order'),
    supabase.from('subjects').select('id, name_en, sort_order').order('sort_order'),
    supabase.rpc('podcast_listeners'),
  ]);
  const subjectName = new Map(((subjects ?? []) as { id: string; name_en: string }[]).map((s) => [s.id, s.name_en]));
  const order = new Map(((subjects ?? []) as { id: string }[]).map((s, i) => [s.id, i]));
  const options: TopicOption[] = ((topics ?? []) as { id: string; name_en: string; subject_id: string }[])
    .sort((a, b) => (order.get(a.subject_id) ?? 99) - (order.get(b.subject_id) ?? 99))
    .map((t) => ({ id: t.id, name: t.name_en, subject: subjectName.get(t.subject_id) ?? '' }));
  const listeners = new Map(((plays ?? []) as { podcast_id: string; listeners: number; finished: number }[]).map((p) => [p.podcast_id, p]));
  const episodes: AdminEpisode[] = ((rows ?? []) as Row[]).map((r) => ({
    id: r.id, title: r.title, topicId: r.topic_id, published: r.status === 'published', error: r.error,
    src: r.storage_path ? audioUrl(r.storage_path) : null, seconds: r.seconds,
    size: r.bytes ? (r.bytes < 1048576 ? `${Math.max(1, Math.round(r.bytes / 1024))} KB` : `${(r.bytes / 1048576).toFixed(1)} MB`) : null, length: minutes(r.seconds),
    driveUrl: `https://drive.google.com/file/d/${r.drive_id}/view`,
    listeners: listeners.get(r.id)?.listeners ?? 0, finished: listeners.get(r.id)?.finished ?? 0,
  }));
  const live = episodes.filter((e) => e.published).length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Podcasts</h1>
          <p className="lead">Audio of the notes. Drop files in the Drive folder, press Sync, listen once, then publish. {episodes.length} episodes, {live} published.</p>
        </div>
      </div>
      <SyncBox />
      {episodes.length === 0
        ? <div className="empty">No episodes yet. Share the Drive folder as &ldquo;Anyone with the link can view&rdquo;, then press Sync.</div>
        : <div className="pod-admin-list">{episodes.map((e) => <EpisodeRow key={e.id} e={e} topics={options} />)}</div>}
    </>
  );
}
