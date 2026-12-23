// The daily VI Challenge: 15 VInotes questions, the same all day, from the chapters on the subjects the
// student is studying. Chapters come in as a parameter so tests can run this without the alias imports.
import type { VIChapter } from './index';

export const VI_CHALLENGE_SIZE = 15;

export type VIChallengeQuestion = VIChapter['questions'][number] & { chapter: string; slug: string };

// FNV-1a: a small stable hash, so the order depends only on the day and the question.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// subjects: slugs of the subjects being studied (empty = no preference). Chapters that cover any of them
// are used; when none match, every chapter is. Questions are taken in turn from each chapter so one big
// chapter does not fill the whole set.
export function pickVIChallenge(chapters: readonly VIChapter[], subjects: readonly string[], day: string, size = VI_CHALLENGE_SIZE) {
  const wanted = new Set(subjects);
  const matching = chapters.filter((c) => c.topics.some((t) => wanted.has(t.split('/')[0])));
  const used = matching.length > 0 ? matching : [...chapters];
  const lists = used.map((c) =>
    c.questions
      .map((q) => ({ ...q, chapter: c.title, slug: c.slug, k: hash(`${day}|${c.slug}|${q.q}`) }))
      .sort((a, b) => a.k - b.k),
  );
  const picked: (VIChallengeQuestion & { k: number })[] = [];
  for (let round = 0; picked.length < size && lists.some((l) => l.length > round); round++) {
    for (const l of [...lists].sort((a, b) => hash(`${day}|${a[0]?.slug}`) - hash(`${day}|${b[0]?.slug}`))) {
      if (picked.length < size && l[round]) picked.push(l[round]);
    }
  }
  return {
    questions: picked.map(({ k: _k, ...q }) => q as VIChallengeQuestion),
    chapters: used.map((c) => c.title),
    fromStudying: matching.length > 0,
  };
}
