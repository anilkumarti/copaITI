'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { startTopicQuiz } from '@/app/actions';
import { SKIP_S, SPEEDS, clock, isDone, nextSpeed, resumeAt } from '@/lib/podcasts';
import { createClient } from '@/lib/supabase/browser';

// One podcast player for the whole app, under the header's layout, so audio keeps playing from page to page.
// Pages start an episode with playEpisode(); the player tells them what is playing with the 'copa:podcast-state' event.

export type Episode = { id: string; title: string; src: string; topicId: string | null; topicName: string | null; seconds: number | null };
type State = { id: string | null; playing: boolean };

const NOW_KEY = 'copa:pod-now';
const SPEED_KEY = 'copa:pod-speed';
const POS_KEY = 'copa:pod-pos:';
const SAVE_EVERY_S = 10;

export function playEpisode(e: Episode) {
  window.dispatchEvent(new CustomEvent<Episode>('copa:podcast', { detail: e }));
}

export default function PodcastPlayer({ userId }: { userId: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [ep, setEp] = useState<Episode | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  const lastSaved = useRef(0);
  const supabase = useRef(createClient());

  const tell = useCallback((s: State) => window.dispatchEvent(new CustomEvent<State>('copa:podcast-state', { detail: s })), []);

  // Refs, so the once-registered listeners always see the current episode and speed.
  const epRef = useRef<Episode | null>(null);
  const speedRef = useRef(1);
  const openToken = useRef(0);
  const started = useRef(false); // played at least once since it was opened

  const save = useCallback(async (force = false) => {
    const a = audio.current;
    const e = epRef.current;
    if (!a || !e || !started.current) return;
    const at = Math.floor(a.currentTime);
    const done = isDone(a.currentTime, a.duration || e.seconds || 0);
    // On the device at once: a save sent while the page closes is often cut off.
    try { localStorage.setItem(POS_KEY + e.id, JSON.stringify({ at, done, t: Date.now() })); } catch {}
    if (!force && Math.abs(at - lastSaved.current) < SAVE_EVERY_S) return;
    lastSaved.current = at;
    await supabase.current.from('podcast_progress').upsert(
      { user_id: userId, podcast_id: e.id, position_s: Math.min(at, 36000), ...(done ? { done: true } : {}), updated_at: new Date().toISOString() },
      { onConflict: 'user_id,podcast_id' },
    );
  }, [userId]);

  const forget = () => { try { localStorage.removeItem(NOW_KEY); } catch {} };

  // Open an episode: picks up where this student stopped last time.
  const open = useCallback(async (e: Episode, autoplay: boolean) => {
    const a = audio.current;
    if (!a) return;
    if (epRef.current?.id === e.id) { if (autoplay) { started.current = true; void a.play().catch(() => setFailed(true)); } return; }
    void save(true); // the place in the episode being left
    const token = ++openToken.current;
    epRef.current = e; started.current = autoplay;
    setEp(e); setEnded(false); setFailed(false); setPos(0); setDur(e.seconds ?? 0);
    try { localStorage.setItem(NOW_KEY, JSON.stringify(e)); } catch {}
    a.src = e.src;
    a.playbackRate = speedRef.current;
    if (autoplay) void a.play().catch(() => setPlaying(false)); // start inside the tap, or phones block it
    const { data } = await supabase.current.from('podcast_progress').select('position_s, done, updated_at').eq('podcast_id', e.id).maybeSingle();
    if (token !== openToken.current) return; // another episode was opened meanwhile
    // The newer of this device's copy and the saved one (which may come from another device).
    let local: { at: number; done: boolean; t: number } | null = null;
    try { local = JSON.parse(localStorage.getItem(POS_KEY + e.id) ?? 'null'); } catch {}
    const useLocal = local && Number.isFinite(local.at) && (!data || local.t > Date.parse(data.updated_at));
    const at = useLocal ? resumeAt(local!.at, e.seconds, local!.done) : resumeAt(data?.position_s ?? 0, e.seconds, !!data?.done);
    if (useLocal && (!data || local!.at > data.position_s)) void supabase.current.from('podcast_progress').upsert(
      { user_id: userId, podcast_id: e.id, position_s: Math.min(local!.at, 36000), ...(local!.done ? { done: true } : {}), updated_at: new Date().toISOString() },
      { onConflict: 'user_id,podcast_id' },
    ); // catch the server up
    lastSaved.current = at;
    const seek = () => { if (at && token === openToken.current) { a.currentTime = at; setPos(at); } };
    if (a.readyState >= 1) seek(); else a.addEventListener('loadedmetadata', seek, { once: true });
  }, [save, userId]);

  // Start from a page, and come back paused on the last episode after a reload.
  useEffect(() => {
    const onPlay = (ev: Event) => void open((ev as CustomEvent<Episode>).detail, true);
    window.addEventListener('copa:podcast', onPlay);
    try {
      const sp = Number(localStorage.getItem(SPEED_KEY));
      if ((SPEEDS as readonly number[]).includes(sp)) { speedRef.current = sp; setSpeed(sp); }
      const last = localStorage.getItem(NOW_KEY);
      if (last) void open(JSON.parse(last) as Episode, false);
    } catch {}
    return () => window.removeEventListener('copa:podcast', onPlay);
  }, [open]);

  useEffect(() => {
    tell({ id: ep?.id ?? null, playing });
    // A Listen button that appears later (on another page) asks what is playing.
    const ask = () => tell({ id: ep?.id ?? null, playing });
    window.addEventListener('copa:podcast-ask', ask);
    return () => window.removeEventListener('copa:podcast-ask', ask);
  }, [ep, playing, tell]);

  // Lock-screen and headphone controls.
  useEffect(() => {
    const ms = typeof navigator !== 'undefined' ? navigator.mediaSession : undefined;
    if (!ms || !ep) return;
    ms.metadata = new MediaMetadata({ title: ep.title, artist: 'COPA ITI Prep', album: ep.topicName ?? 'Podcasts', artwork: [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }] });
    const a = audio.current!;
    const set = (k: MediaSessionAction, f: MediaSessionActionHandler | null) => { try { ms.setActionHandler(k, f); } catch {} };
    set('play', () => void a.play());
    set('pause', () => a.pause());
    set('seekbackward', () => { a.currentTime = Math.max(0, a.currentTime - SKIP_S); });
    set('seekforward', () => { a.currentTime = Math.min(a.duration || Infinity, a.currentTime + SKIP_S); });
    set('seekto', (d) => { if (d.seekTime != null) a.currentTime = d.seekTime; });
    return () => { (['play', 'pause', 'seekbackward', 'seekforward', 'seekto'] as MediaSessionAction[]).forEach((k) => set(k, null)); };
  }, [ep]);

  // Save the place when the tab is hidden or closed.
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') void save(true); };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', hide);
    return () => { document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', hide); };
  }, [save]);

  const a = audio.current;
  const toggle = () => { if (!a) return; if (a.paused) { setEnded(false); setFailed(false); started.current = true; void a.play().catch(() => setFailed(true)); } else a.pause(); };
  const skip = (s: number) => { if (a) a.currentTime = Math.max(0, Math.min(a.duration || Infinity, a.currentTime + s)); };
  const changeSpeed = () => { const s = nextSpeed(speed); speedRef.current = s; setSpeed(s); if (a) a.playbackRate = s; try { localStorage.setItem(SPEED_KEY, String(s)); } catch {} };
  const close = () => { void save(true); a?.pause(); a?.removeAttribute('src'); a?.load(); epRef.current = null; openToken.current++; setEp(null); setPlaying(false); forget(); };

  return (
    <>
      <audio ref={audio} preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => { setPlaying(false); void save(true); }}
        onTimeUpdate={(e) => { setPos(e.currentTarget.currentTime); void save(); }}
        onLoadedMetadata={(e) => { if (Number.isFinite(e.currentTarget.duration)) setDur(e.currentTarget.duration); e.currentTarget.playbackRate = speedRef.current; }}
        onEnded={() => { setEnded(true); setPlaying(false); void save(true); }}
        onError={() => {
          if (!epRef.current) return;
          if (!started.current) { epRef.current = null; setEp(null); forget(); return; } // the saved episode is gone: close quietly
          setFailed(true);
        }} />
      {ep && (
        <div className="pod-bar" role="region" aria-label="Podcast player">
          <div className="pod-bar-top">
            <button type="button" className="pod-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
              {playing
                ? <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                : <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z" /></svg>}
            </button>
            <div className="pod-bar-text">
              <b title={ep.title}>{ep.title}</b>
              <small>{failed ? 'Could not play. Check your connection and press play.' : ep.topicName ?? 'Podcast'}</small>
            </div>
            <button type="button" className="pod-icon" onClick={() => skip(-SKIP_S)} aria-label={`Back ${SKIP_S} seconds`}>−{SKIP_S}</button>
            <button type="button" className="pod-icon" onClick={() => skip(SKIP_S)} aria-label={`Forward ${SKIP_S} seconds`}>+{SKIP_S}</button>
            <button type="button" className="pod-speed" onClick={changeSpeed} aria-label={`Speed ${speed} times. Change speed`}>{speed}×</button>
            <button type="button" className="pod-icon pod-close" onClick={close} aria-label="Close the player">×</button>
          </div>
          <div className="pod-seek">
            <span>{clock(pos)}</span>
            <input type="range" min={0} max={Math.max(1, Math.floor(dur))} step={1} value={Math.min(Math.floor(pos), Math.floor(dur) || 0)}
              aria-label="Position in the episode" onChange={(e) => { if (a) a.currentTime = Number(e.target.value); setPos(Number(e.target.value)); }}
              style={{ ['--p' as string]: `${dur ? (100 * pos) / dur : 0}%` }} />
            <span>{dur ? `−${clock(dur - pos)}` : '–:––'}</span>
          </div>
          {ended && ep.topicId && (
            <div className="pod-next">
              <span>Done. Check what stuck:</span>
              <form action={startTopicQuiz}><input type="hidden" name="topic" value={ep.topicId} /><button type="submit" className="btn small">Quiz me: 10 questions</button></form>
              <Link href={`/learn/${ep.topicId}`} className="btn secondary small">Read the notes</Link>
            </div>
          )}
        </div>
      )}
    </>
  );
}
