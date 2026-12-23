// VInotes: the user's own brand of chapter notes and practice questions, kept apart from the main
// notes and question bank. Each chapter lives in its own file; add new ones to VI_CHAPTERS, newest first.
import { CONNECTED_WORLD, CONNECTED_WORLD_QUESTIONS, type VIQuestion } from '@/lib/vinotes/connected-world';

export type { VIQuestion };

export type VIChapter = {
  slug: string;
  title: string;
  addedOn: string;
  topics: readonly string[];
  syllabus: readonly string[];
  notes: string;
  questions: VIQuestion[];
};

export const VI_CHAPTERS: VIChapter[] = [
  { ...CONNECTED_WORLD, questions: CONNECTED_WORLD_QUESTIONS },
];

export const viChapter = (slug: string) => VI_CHAPTERS.find((c) => c.slug === slug);

// The id that noteToc gives a "## N. Title" heading, so a question can link to the part of the notes to revise.
export const viSectionId = (notes: string, section: string) => {
  const line = notes.split('\n').find((l) => /^##\s+/.test(l) && l.replace(/^##\s+(\d+\.\s*)?/, '').trim() === section);
  return line ? 'n-' + line.replace(/^##\s+/, '').toLowerCase().replace(/\*\*|`/g, '').replace(/[^a-z0-9\u0900-\u097f]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) : undefined;
};
