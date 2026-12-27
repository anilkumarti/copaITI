'use client';

import { useState } from 'react';
import { preconnect } from 'react-dom';
import { driveUrl, partsIn, previewUrl, type AudioLesson } from '@/lib/audioLessons';

const DRIVE = 'https://drive.google.com';

// One audio lesson. Drive's player loads only after "Listen" is tapped, so pages stay light.
// "Open in Drive" is the backup when the embedded player does not load (for example, a strict browser).
// compact: one slim line (the Learn list); the full card is used on lesson pages and Podcasts.
export default function DriveAudio({ lesson, compact = false }: { lesson: AudioLesson; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  // Drive's player is a whole Drive page, so open the connection to Drive early to cut the wait after a tap.
  preconnect(DRIVE);
  const total = partsIn(lesson.subject);
  const part = `Part ${lesson.part}${total > 1 ? ` of ${total}` : ''}`;
  const frame = open && (
    <div className="da-frame-box">
      <span className="da-loading" aria-hidden="true">Loading Drive&apos;s player…</span>
      <iframe className="da-frame" src={previewUrl(lesson.id)} title={`Audio: part ${lesson.part}, ${lesson.title}`} allow="autoplay" />
    </div>
  );
  const drive = <a className="da-drive" href={driveUrl(lesson.id)} target="_blank" rel="noopener noreferrer">Open in Drive</a>;

  if (compact) {
    return (
      <div className={`da-slim${open ? ' open' : ''}`}>
        <button type="button" className="da-slim-row" onClick={() => setOpen(!open)} aria-expanded={open} title={lesson.covers}
          aria-label={`${open ? 'Close' : 'Listen to'} part ${lesson.part}: ${lesson.title}`}>
          <span className="da-slim-icon" aria-hidden="true">{open ? '■' : '▶'}</span>
          <span className="da-slim-text"><b>{part}</b> · {lesson.title}</span>
          <span className="da-slim-go" aria-hidden="true">{open ? 'Close' : 'Listen'}</span>
        </button>
        {open && <>{frame}<div className="da-slim-foot">{drive}</div></>}
      </div>
    );
  }

  return (
    <div className={`da${open ? ' open' : ''}`}>
      <div className="da-row">
        <span className="da-icon" aria-hidden="true">🎧</span>
        <div className="da-text">
          <b>{part}: {lesson.title}</b>
          <small>{lesson.covers}</small>
        </div>
        <div className="da-btns">
          {open
            ? <button type="button" className="btn secondary small" onClick={() => setOpen(false)}>Close</button>
            : <button type="button" className="btn small" onClick={() => setOpen(true)} aria-label={`Listen to part ${lesson.part}: ${lesson.title}`}>Listen</button>}
          {drive}
        </div>
      </div>
      {frame}
    </div>
  );
}
