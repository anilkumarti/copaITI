'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { PODCAST_FOLDER, driveIdFrom, extFor, guessTopic, titleFrom } from '@/lib/podcasts';
import { downloadAudio, listFolder } from '@/lib/podcastsServer';
import { getProfile } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export type Res = { ok: true; message: string } | { ok: false; error: string };
const isAdmin = async () => (await getProfile())?.role === 'admin';
const NOT_ADMIN: Res = { ok: false, error: 'This account is not an admin.' };
const ID = /^[0-9a-f-]{36}$/i;
const BUDGET_MS = 40_000; // leave room under the 60-second limit; the admin presses again for the rest

const refresh = () => { revalidatePath('/admin/podcasts'); revalidatePath('/podcasts'); revalidatePath('/learn', 'layout'); };

async function topicsList() {
  const { data } = await createClient().from('topics').select('id, name_en');
  return ((data ?? []) as { id: string; name_en: string }[]).map((t) => ({ id: t.id, name: t.name_en }));
}

/** Adds rows for Drive files not seen before, with a guessed topic. Returns how many were new. */
async function addNew(files: { id: string; title: string }[]): Promise<number> {
  if (!files.length) return 0;
  const supabase = createClient();
  const { data: have } = await supabase.from('podcasts').select('drive_id').in('drive_id', files.map((f) => f.id));
  const known = new Set(((have ?? []) as { drive_id: string }[]).map((h) => h.drive_id));
  const fresh = files.filter((f) => !known.has(f.id));
  if (!fresh.length) return 0;
  const topics = await topicsList();
  const rows = fresh.map((f) => { const title = titleFrom(f.title); return { drive_id: f.id, title, topic_id: guessTopic(title, topics)?.id ?? null }; });
  const { error } = await supabase.from('podcasts').insert(rows);
  if (error) throw new Error(error.message);
  return rows.length;
}

/** Copies episodes not yet in storage, one by one, until the time budget is used. */
async function copyPending(only?: string): Promise<{ copied: number; failed: number; left: number }> {
  const supabase = createClient();
  let q = supabase.from('podcasts').select('id, drive_id').is('storage_path', null).order('added_at');
  q = only ? q.eq('id', only) : q.is('error', null);
  const { data } = await q;
  const todo = (data ?? []) as { id: string; drive_id: string }[];
  const start = Date.now();
  let copied = 0, failed = 0;
  for (const p of todo) {
    if (Date.now() - start > BUDGET_MS) break;
    const got = await downloadAudio(p.drive_id);
    if (!got.ok) { failed++; await supabase.from('podcasts').update({ error: got.error }).eq('id', p.id); continue; }
    const path = `${p.id}/${randomUUID()}.${extFor(got.mime)}`;
    const { error } = await supabase.storage.from('podcasts').upload(path, got.bytes, { contentType: got.mime, cacheControl: '31536000', upsert: false });
    if (error) { failed++; await supabase.from('podcasts').update({ error: `Saving the audio failed: ${error.message}` }).eq('id', p.id); continue; }
    await supabase.from('podcasts').update({ storage_path: path, mime: got.mime, bytes: got.bytes.length, error: null }).eq('id', p.id);
    copied++;
  }
  return { copied, failed, left: todo.length - copied - failed };
}

const report = (added: number, c: { copied: number; failed: number; left: number }) => {
  const parts = [added ? `${added} new in Drive` : 'Nothing new in Drive', `${c.copied} copied`];
  if (c.failed) parts.push(`${c.failed} failed (see the list)`);
  if (c.left) parts.push(`${c.left} still to copy: press Sync again`);
  return `${parts.join(' · ')}.`;
};

/** Reads the Drive folder, adds new files as drafts and copies their audio into the app. */
export async function syncPodcasts(folderLink: string): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  const folder = folderLink.trim() ? driveIdFrom(folderLink) : PODCAST_FOLDER;
  if (!folder) return { ok: false, error: 'That does not look like a Drive folder link.' };
  const listed = await listFolder(folder);
  if (!listed.ok) return listed;
  try {
    const added = await addNew(listed.files);
    const c = await copyPending();
    refresh();
    return { ok: true, message: report(added, c) };
  } catch (e) {
    return { ok: false, error: `Could not save the list: ${(e as Error).message}` };
  }
}

/** Adds episodes from Drive file links (one per line), for files outside the folder. */
export async function addPodcastLinks(text: string): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  const ids = [...new Set(text.split(/\s+/).map(driveIdFrom).filter((x): x is string => !!x))];
  if (!ids.length) return { ok: false, error: 'Paste one or more Drive file links.' };
  try {
    const added = await addNew(ids.map((id) => ({ id, title: 'New episode' })));
    const c = await copyPending();
    refresh();
    return { ok: true, message: `${report(added, c)} Give the new episodes a title before publishing.` };
  } catch (e) {
    return { ok: false, error: `Could not save the list: ${(e as Error).message}` };
  }
}

/** Tries one failed copy again. */
export async function retryPodcast(id: string): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  if (!ID.test(id)) return { ok: false, error: 'Unknown episode.' };
  await createClient().from('podcasts').update({ error: null }).eq('id', id);
  const c = await copyPending(id);
  refresh();
  return c.copied ? { ok: true, message: 'Copied.' } : { ok: false, error: 'Still failing: see the message on the episode.' };
}

export async function updatePodcast(id: string, title: string, topicId: string): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  if (!ID.test(id)) return { ok: false, error: 'Unknown episode.' };
  const t = title.replace(/\s+/g, ' ').trim().slice(0, 200);
  if (!t) return { ok: false, error: 'Give it a title.' };
  const { error } = await createClient().from('podcasts').update({ title: t, topic_id: ID.test(topicId) ? topicId : null }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true, message: 'Saved.' };
}

export async function setPodcastPublished(id: string, on: boolean): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  if (!ID.test(id)) return { ok: false, error: 'Unknown episode.' };
  const supabase = createClient();
  const { data: p } = await supabase.from('podcasts').select('storage_path, topic_id').eq('id', id).maybeSingle();
  if (on && !p?.storage_path) return { ok: false, error: 'The audio is not copied yet.' };
  if (on && !p?.topic_id) return { ok: false, error: 'Pick the topic first, so students find it with the notes.' };
  const { error } = await supabase.from('podcasts').update({ status: on ? 'published' : 'draft', published_at: on ? new Date().toISOString() : null }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true, message: on ? 'Published: students can listen now.' : 'Hidden from students.' };
}

/** Length in seconds, read from the audio by the admin's browser. */
export async function savePodcastSeconds(id: string, seconds: number): Promise<void> {
  if (!(await isAdmin()) || !ID.test(id) || !Number.isFinite(seconds) || seconds < 1 || seconds > 36000) return;
  await createClient().from('podcasts').update({ seconds: Math.round(seconds) }).eq('id', id).is('seconds', null);
}

/** Removes the episode and its audio. The Drive file stays; it comes back as a draft on the next sync. */
export async function deletePodcast(id: string): Promise<Res> {
  if (!(await isAdmin())) return NOT_ADMIN;
  if (!ID.test(id)) return { ok: false, error: 'Unknown episode.' };
  const supabase = createClient();
  const { data: p } = await supabase.from('podcasts').select('storage_path').eq('id', id).maybeSingle();
  if (p?.storage_path) await supabase.storage.from('podcasts').remove([p.storage_path]);
  const { error } = await supabase.from('podcasts').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  refresh();
  return { ok: true, message: 'Deleted. The file is still in Drive: remove it there too, or it comes back on the next sync.' };
}
