import { CREDITS } from './hardware-credits';
import { LABELS } from './hardware-labels';
import type { VisualDrawing, VisualPhoto } from './types';

type Credits = Record<string, { author: string; licence: string; source: string }>;

// Makes the photo helper for a subject: each photo carries its Commons credit (looked up by file name; a missing
// credit fails the tests) and any numbered labels drawn for that file.
export const photoMaker = (credits: Credits) => (file: string, alt: string, caption?: string): VisualPhoto => ({
  kind: 'photo', file, alt, caption, credit: credits[file] ?? { author: '', licence: '', source: '' },
  ...(LABELS[file] ? { labels: LABELS[file] } : {}),
});

// A Hardware photo.
export const P = photoMaker(CREDITS);

// A diagram drawn in the app.
export const D = (drawing: string, alt: string, caption?: string): VisualDrawing => ({ kind: 'drawing', drawing, alt, caption });
