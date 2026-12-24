import { TOPIC_MARKS } from '@/lib/examWeights';
import { forecast, type ForecastRow } from '@/lib/forecast';

export type Evidence = Pick<ForecastRow, 'n' | 'c' | 'w' | 'wc'> & { topic_id: string };
export type Expected = { got: number; max: number } | null;

export const evidenceMap = (rows: unknown) => new Map(((rows ?? []) as Evidence[]).map((e) => [e.topic_id, e]));

// Expected exam marks from one subject: the Score forecast's method (first answers, recent ones counting more),
// worked out on that subject alone. Used by the subject page and the All subjects page, so the two always agree.
export function subjectExpected(
  subject: { id: string; slug: string; name_en: string },
  topics: { id: string; slug: string; name_en: string }[],
  ev: Map<string, Evidence>,
): Expected {
  const marks = TOPIC_MARKS[subject.slug];
  if (!marks) return null;
  const fc = forecast(topics.map((t) => ({
    topic_id: t.id, topic_slug: t.slug, name_en: t.name_en, subject_id: subject.id, subject_slug: subject.slug, subject_en: subject.name_en,
    n: 0, c: 0, w: 0, wc: 0, ...ev.get(t.id),
  })), { [subject.slug]: marks }, []);
  const line = fc.subjects[0];
  return line && line.max >= 0.5 && fc.answered > 0 ? { got: Math.round(line.expected * 10) / 10, max: Math.round(line.max * 10) / 10 } : null;
}
