import { HARDWARE } from './hardware';
import { NETWORKING } from './networking';
import type { VisualItem, VisualSubject } from './types';
import { topicPack, type TopicPack } from './topics';

// Subjects in the order they appear. Operating Systems and others can be added here later.
export const VISUAL_SUBJECTS: VisualSubject[] = [HARDWARE, NETWORKING];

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

// "Saved" covers both the old "Revise later" and "Bookmark" marks, which are now one button.
export const SHOW_KEYS = ['all', 'unlearned', 'saved'] as const;
export type ShowKey = (typeof SHOW_KEYS)[number];
type Marks = Record<string, { learned: boolean; revise: boolean; starred: boolean } | undefined>;

// Does this concept pass the "show" filter?
export function passes(show: string, item: VisualItem, marks: Marks): boolean {
  const m = marks[item.id];
  if (show === 'unlearned') return !m?.learned;
  if (show === 'saved') return !!(m?.revise || m?.starred);
  return true;
}

// The concepts in a topic pack, in subject order.
export function inPack(subject: VisualSubject, pack: TopicPack): Set<string> {
  return new Set(subject.items.filter((i) => pack.items?.includes(i.id) || pack.sections?.includes(i.section)).map((i) => i.id));
}

// The concepts the student is looking through: one filter and, optionally, one section or one syllabus topic.
export function visibleItems(subject: VisualSubject, marks: Marks, show: string, section: string | null, topic?: string | null) {
  const pack = topic ? topicPack(topic) : undefined;
  const ids = pack ? inPack(subject, pack) : null;
  return subject.items.filter((i) => passes(show, i, marks) && (!section || i.section === section) && (!ids || ids.has(i.id)));
}

// The query string that carries the student's list (filter, section, topic) from page to page.
export function listQuery(o: { show?: string | null; section?: string | null; topic?: string | null }): string {
  const q = new URLSearchParams();
  if (o.show && o.show !== 'all') q.set('show', o.show);
  if (o.section) q.set('section', o.section);
  if (o.topic) q.set('topic', o.topic);
  const s = q.toString();
  return s ? `?${s}` : '';
}
