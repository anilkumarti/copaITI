import { CREDITS } from './hardware-credits';
import { LABELS } from './hardware-labels';
import type { VisualDrawing, VisualPhoto } from './types';

// A photo with its Commons credit (looked up by file name; a missing credit fails the tests).
export const P = (file: string, alt: string, caption?: string): VisualPhoto => ({
  kind: 'photo', file, alt, caption, credit: CREDITS[file] ?? { author: '', licence: '', source: '' },
  ...(LABELS[file] ? { labels: LABELS[file] } : {}),
});

// A diagram drawn in the app.
export const D = (drawing: string, alt: string, caption?: string): VisualDrawing => ({ kind: 'drawing', drawing, alt, caption });
