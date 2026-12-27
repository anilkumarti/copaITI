import { MAX_BYTES, audioType, parseFolderListing } from '@/lib/podcasts';
import { createClient } from '@/lib/supabase/server';

// Reading episodes from Google Drive. The folder and its files must be shared as "Anyone with the link can view".
// PODCAST_FOLDER_URL and PODCAST_FILE_URL let a local copy stand in for Drive ({id} is replaced).
const folderUrl = (id: string) => (process.env.PODCAST_FOLDER_URL || 'https://drive.google.com/embeddedfolderview?id={id}').replace('{id}', encodeURIComponent(id));
const fileUrl = (id: string) => (process.env.PODCAST_FILE_URL || 'https://drive.usercontent.google.com/download?id={id}&export=download&confirm=t').replace('{id}', encodeURIComponent(id));

const NOT_SHARED = 'Drive did not share it. In Drive, set the folder (or file) to "Anyone with the link can view", then sync again.';

export type Listed = { ok: true; files: { id: string; title: string }[] } | { ok: false; error: string };

/** The files in a Drive folder. */
export async function listFolder(folderId: string): Promise<Listed> {
  let html: string;
  try {
    const res = await fetch(folderUrl(folderId), { cache: 'no-store' });
    if (!res.ok) return { ok: false, error: res.status === 404 ? NOT_SHARED : `Drive answered ${res.status}. Try again in a minute.` };
    html = await res.text();
  } catch {
    return { ok: false, error: 'Could not reach Google Drive. Try again in a minute.' };
  }
  if (!/flip-entry|class="folder-view/.test(html)) return { ok: false, error: NOT_SHARED };
  return { ok: true, files: parseFolderListing(html) };
}

export type Downloaded = { ok: true; bytes: Uint8Array; mime: string } | { ok: false; error: string };

/** One audio file from Drive, checked to really be audio and under the size limit. */
export async function downloadAudio(driveId: string): Promise<Downloaded> {
  let res: Response;
  try {
    res = await fetch(fileUrl(driveId), { cache: 'no-store', redirect: 'follow' });
  } catch {
    return { ok: false, error: 'Could not reach Google Drive. Try again in a minute.' };
  }
  if (!res.ok) return { ok: false, error: res.status === 404 || res.status === 403 ? NOT_SHARED : `Drive answered ${res.status}.` };
  const size = Number(res.headers.get('content-length') || 0);
  if (size > MAX_BYTES) return { ok: false, error: `The file is ${Math.round(size / 1048576)} MB. The limit is 50 MB: export it at a lower bitrate.` };
  if ((res.headers.get('content-type') ?? '').includes('text/html')) return { ok: false, error: NOT_SHARED };
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length > MAX_BYTES) return { ok: false, error: 'The file is over 50 MB. Export it at a lower bitrate.' };
  const mime = audioType(bytes);
  if (!mime) return { ok: false, error: 'This file is not audio the app can play (MP3, M4A, AAC, OGG, WAV or WebM).' };
  return { ok: true, bytes, mime };
}

/** Where students stream a copied episode from. */
export const audioUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/podcasts/${path.split('/').map(encodeURIComponent).join('/')}`;

export type PublishedEpisode = { id: string; title: string; src: string; topicId: string | null; topicName: string | null; seconds: number | null;
  subjectId: string | null; subjectName: string | null; subjectOrder: number; publishedAt: string | null; position: number; done: boolean };

/** Published episodes with their topic and subject, and this student's place in each. Pass topic ids to narrow it. */
export async function publishedEpisodes(topicIds?: string[]): Promise<PublishedEpisode[]> {
  const supabase = createClient();
  let q = supabase.from('podcasts').select('id, title, topic_id, storage_path, seconds, published_at').eq('status', 'published').not('storage_path', 'is', null).order('published_at', { ascending: false });
  if (topicIds) q = q.in('topic_id', topicIds);
  const { data: rows } = await q;
  const list = (rows ?? []) as { id: string; title: string; topic_id: string | null; storage_path: string; seconds: number | null; published_at: string | null }[];
  if (!list.length) return [];
  const tIds = [...new Set(list.map((r) => r.topic_id).filter((x): x is string => !!x))];
  const [{ data: topics }, { data: prog }] = await Promise.all([
    tIds.length ? supabase.from('topics').select('id, name_en, subject_id').in('id', tIds) : Promise.resolve({ data: [] }),
    supabase.from('podcast_progress').select('podcast_id, position_s, done').in('podcast_id', list.map((r) => r.id)),
  ]);
  const tMap = new Map(((topics ?? []) as { id: string; name_en: string; subject_id: string }[]).map((t) => [t.id, t]));
  const sIds = [...new Set([...tMap.values()].map((t) => t.subject_id))];
  const { data: subs } = sIds.length ? await supabase.from('subjects').select('id, name_en, sort_order').in('id', sIds) : { data: [] };
  const sMap = new Map(((subs ?? []) as { id: string; name_en: string; sort_order: number }[]).map((s) => [s.id, s]));
  const pMap = new Map(((prog ?? []) as { podcast_id: string; position_s: number; done: boolean }[]).map((p) => [p.podcast_id, p]));
  return list.map((r) => {
    const t = r.topic_id ? tMap.get(r.topic_id) : undefined;
    const s = t ? sMap.get(t.subject_id) : undefined;
    const p = pMap.get(r.id);
    return { id: r.id, title: r.title, src: audioUrl(r.storage_path), topicId: r.topic_id, topicName: t?.name_en ?? null, seconds: r.seconds,
      subjectId: s?.id ?? null, subjectName: s?.name_en ?? null, subjectOrder: s?.sort_order ?? 999, publishedAt: r.published_at,
      position: p?.position_s ?? 0, done: !!p?.done };
  });
}
