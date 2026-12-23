import { HARDWARE } from './hardware';
import type { VisualItem, VisualSubject } from './types';

// Subjects in the order they appear. Add Networking, Operating Systems and others here later.
export const VISUAL_SUBJECTS: VisualSubject[] = [HARDWARE];

export const visualSubject = (slug: string) => VISUAL_SUBJECTS.find((s) => s.slug === slug);

export const visualItem = (subject: VisualSubject, id: string) => subject.items.find((i) => i.id === id);

// The key a mark is stored under: "<subject>/<item>".
export const markKey = (subject: string, item: string) => `${subject}/${item}`;

export const photoSrc = (subject: string, file: string, small = false) => `/visulator/${subject}/${file}${small ? '-s' : ''}.webp`;

// The concept before and after this one, in subject order (wrapping round).
export function neighbours(subject: VisualSubject, id: string): { prev: VisualItem; next: VisualItem } {
  const i = subject.items.findIndex((x) => x.id === id);
  const n = subject.items.length;
  return { prev: subject.items[(i - 1 + n) % n], next: subject.items[(i + 1) % n] };
}

export const IMPORTANCE_LABEL = { high: 'High', medium: 'Medium', low: 'Low' } as const;

export const SHOW_KEYS = ['all', 'unlearned', 'revise', 'starred', 'high'] as const;
export type ShowKey = (typeof SHOW_KEYS)[number];
type Marks = Record<string, { learned: boolean; revise: boolean; starred: boolean } | undefined>;

// Does this concept pass the "show" filter?
export function passes(show: string, item: VisualItem, marks: Marks): boolean {
  const m = marks[item.id];
  if (show === 'unlearned') return !m?.learned;
  if (show === 'revise') return !!m?.revise;
  if (show === 'starred') return !!m?.starred;
  if (show === 'high') return item.importance === 'high';
  return true;
}

// The concepts the student is looking through: one filter and, optionally, one section.
export const visibleItems = (subject: VisualSubject, marks: Marks, show: string, section: string | null) =>
  subject.items.filter((i) => passes(show, i, marks) && (!section || i.section === section));
