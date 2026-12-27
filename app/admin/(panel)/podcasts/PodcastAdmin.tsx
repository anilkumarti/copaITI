'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { PODCAST_FOLDER } from '@/lib/podcasts';
import { addPodcastLinks, deletePodcast, retryPodcast, savePodcastSeconds, setPodcastPublished, syncPodcasts, updatePodcast, type Res } from './actions';

export type TopicOption = { id: string; name: string; subject: string };
export type AdminEpisode = {
  id: string; title: string; topicId: string | null; published: boolean; error: string | null;
  src: string | null; seconds: number | null; size: string | null; length: string; driveUrl: string;
  listeners: number; finished: number;
};

function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [res, setRes] = useState<Res | null>(null);
  const run = (f: () => Promise<Res>, then?: () => void) => start(async () => { const r = await f(); setRes(r); if (r.ok) then?.(); router.refresh(); });
  const note = res && <p className={`pod-admin-msg ${res.ok ? 'ok' : 'bad'}`} role="status">{res.ok ? res.message : res.error}</p>;
  return { pending, run, note };
}

export function SyncBox() {
  const sync = useAction();
  const links = useAction();
  const [folder, setFolder] = useState('');
  const [text, setText] = useState('');
  return (
    <section className="card pod-admin-sync">
      <div className="pod-admin-sync-row">
        <div>
          <h2>Sync from Drive</h2>
          <p className="muted">Reads <a href={`https://drive.google.com/drive/folders/${PODCAST_FOLDER}`} target="_blank" rel="noreferrer">the Audio overviews folder</a>, adds new files as drafts and copies their audio into the app. Students never see Drive.</p>
        </div>
        <button type="button" className="btn" disabled={sync.pending} onClick={() => sync.run(() => syncPodcasts(folder))}>{sync.pending ? 'Syncing… (large files take a minute)' : 'Sync now'}</button>
      </div>
      {sync.note}
      <details className="pod-admin-more">
        <summary>Another folder, or single file links</summary>
        <label className="field">Folder link (leave empty for the usual one)
          <input value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="https://drive.google.com/drive/folders/…" />
        </label>
        <label className="field">Drive file links, one per line
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://drive.google.com/file/d/…/view" />
        </label>
        <button type="button" className="btn secondary" disabled={links.pending || !text.trim()} onClick={() => links.run(() => addPodcastLinks(text), () => setText(''))}>{links.pending ? 'Adding…' : 'Add these files'}</button>
        {links.note}
      </details>
    </section>
  );
}

export function EpisodeRow({ e, topics }: { e: AdminEpisode; topics: TopicOption[] }) {
  const act = useAction();
  const [title, setTitle] = useState(e.title);
  const [topic, setTopic] = useState(e.topicId ?? '');
  const dirty = title !== e.title || topic !== (e.topicId ?? '');
  const subjects = [...new Set(topics.map((t) => t.subject))];
  return (
    <article className={`card pod-admin-ep${e.published ? ' live' : ''}`}>
      <div className="pod-admin-head">
        <span className={`badge ${e.published ? 'success' : ''}`}>{e.published ? 'Published' : e.src ? 'Draft: listen, then publish' : e.error ? 'Copy failed' : 'Not copied yet'}</span>
        <span className="muted">{[e.length, e.size, e.listeners ? `${e.listeners} listened · ${e.finished} finished` : ''].filter(Boolean).join(' · ')}</span>
        <a className="muted" href={e.driveUrl} target="_blank" rel="noreferrer">Drive file</a>
      </div>
      {e.error && <p className="pod-admin-msg bad">{e.error}</p>}
      {e.src && (
        <audio controls preload="metadata" src={e.src} className="pod-admin-audio"
          onLoadedMetadata={(ev) => { const d = ev.currentTarget.duration; if (!e.seconds && Number.isFinite(d)) void savePodcastSeconds(e.id, d); }} />
      )}
      <div className="pod-admin-fields">
        <label className="field">Title<input value={title} maxLength={200} onChange={(ev) => setTitle(ev.target.value)} /></label>
        <label className="field">Topic (the notes it goes with)
          <select value={topic} onChange={(ev) => setTopic(ev.target.value)}>
            <option value="">Pick a topic…</option>
            {subjects.map((s) => (
              <optgroup key={s} label={s}>{topics.filter((t) => t.subject === s).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>
            ))}
          </select>
        </label>
      </div>
      <div className="pod-admin-actions">
        {dirty && <button type="button" className="btn" disabled={act.pending} onClick={() => act.run(() => updatePodcast(e.id, title, topic))}>Save</button>}
        {e.error && <button type="button" className="btn secondary" disabled={act.pending} onClick={() => act.run(() => retryPodcast(e.id))}>Try copying again</button>}
        {e.src && !dirty && (e.published
          ? <button type="button" className="btn secondary" disabled={act.pending} onClick={() => act.run(() => setPodcastPublished(e.id, false))}>Hide from students</button>
          : <button type="button" className="btn" disabled={act.pending} onClick={() => act.run(() => setPodcastPublished(e.id, true))}>Publish</button>)}
        <button type="button" className="btn ghost pod-del" disabled={act.pending}
          onClick={() => { if (confirm(`Delete "${e.title}" and its copied audio?\n\nAlso remove the file from the Drive folder, or the next sync adds it back as a draft.`)) act.run(() => deletePodcast(e.id)); }}>Delete</button>
      </div>
      {act.note}
    </article>
  );
}
