'use client';

import { useState } from 'react';
import { driveUrl, partsIn, previewUrl, type AudioLesson } from '@/lib/audioLessons';

// One audio lesson. Drive's player loads only after "Listen" is tapped, so pages stay light.
// "Open in Drive" is the backup when the embedded player does not load (for example, a strict browser).
export default function DriveAudio({ lesson, compact = false }: { lesson: AudioLesson; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const total = partsIn(lesson.subject);
  return (
    <div className={`da${compact ? ' da-compact' : ''}${open ? ' open' : ''}`}>
      <div className="da-row">
        <span className="da-icon" aria-hidden="true">🎧</span>
        <div className="da-text">
          <b>Part {lesson.part}{total > 1 ? ` of ${total}` : ''}: {lesson.title}</b>
          <small>{lesson.covers}</small>
        </div>
        <div className="da-btns">
          {open
            ? <button type="button" className="btn secondary small" onClick={() => setOpen(false)}>Close</button>
            : <button type="button" className="btn small" onClick={() => setOpen(true)} aria-label={`Listen to part ${lesson.part}: ${lesson.title}`}>Listen</button>}
          <a className="da-drive" href={driveUrl(lesson.id)} target="_blank" rel="noopener noreferrer">Open in Drive</a>
        </div>
      </div>
      {open && (
        <iframe className="da-frame" src={previewUrl(lesson.id)} title={`Audio: part ${lesson.part}, ${lesson.title}`}
          allow="autoplay" loading="lazy" />
      )}
    </div>
  );
}
