'use client';

import { useEffect, useState } from 'react';
import { minutes } from '@/lib/podcasts';
import { playEpisode, type Episode } from './PodcastPlayer';

// A Listen button for one episode. It shows Playing while the app-wide player plays this episode.
export default function PlayEpisode({ e, done, className = 'btn secondary', label }: { e: Episode; done?: boolean; className?: string; label?: string }) {
  const [state, setState] = useState<{ id: string | null; playing: boolean }>({ id: null, playing: false });
  useEffect(() => {
    const on = (ev: Event) => setState((ev as CustomEvent<{ id: string | null; playing: boolean }>).detail);
    window.addEventListener('copa:podcast-state', on);
    window.dispatchEvent(new Event('copa:podcast-ask'));
    return () => window.removeEventListener('copa:podcast-state', on);
  }, []);
  const now = state.id === e.id && state.playing;
  return (
    <button type="button" className={`${className} pod-listen${now ? ' on' : ''}`} onClick={() => playEpisode(e)} aria-pressed={now}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        {now
          ? <path fill="currentColor" d="M4 10h2v4H4zm4-3h2v10H8zm4-3h2v16h-2zm4 4h2v8h-2zm4 2h2v4h-2z" />
          : <path fill="currentColor" d="M12 3a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h1v-8H6v-1a6 6 0 0 1 12 0v1h-2v8h1a3 3 0 0 0 3-3v-6a8 8 0 0 0-8-8z" />}
      </svg>
      <span>{now ? 'Playing' : label ?? 'Listen'}</span>
      {!now && e.seconds ? <small>{minutes(e.seconds)}</small> : null}
      {done && !now ? <small className="pod-done">✓ heard</small> : null}
    </button>
  );
}
