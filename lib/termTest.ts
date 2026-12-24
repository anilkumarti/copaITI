// Full forms and definitions test for one subject, built from the Full Form Bank.
// Pure: the bank and the shuffle are passed in, so this stays easy to test.
import type { FullForm } from './fullForms';

export type TermKind = 'full' | 'meaning' | 'mix';
export type TermQuestion = {
  ask: 'full' | 'meaning';
  prompt: string;
  options: string[];
  correct: number;
  term: FullForm;
};
type Shuffle = <T>(list: T[]) => T[];

export const termsOf = (bank: FullForm[], subjectSlug: string) => bank.filter((x) => x.topic.split('/')[0] === subjectSlug);

// A definition that spells out its own short form would give the answer away.
const namesItself = (x: FullForm) => new RegExp(`(^|[^A-Za-z0-9])${x.s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9]|$)`).test(x.m);

// Three wrong options: the same subject first (harder), then the whole bank if the subject is small.
// Wrong full forms that start with the same letter come first, so the first letter alone does not give it away.
function wrongOptions(x: FullForm, pick: (y: FullForm) => string, pool: FullForm[], bank: FullForm[], mix: Shuffle): string[] {
  const right = pick(x).toLowerCase();
  const seen = new Set([right]);
  const out: string[] = [];
  const add = (list: FullForm[]) => {
    for (const y of list) {
      const v = pick(y);
      if (out.length === 3 || seen.has(v.toLowerCase()) || y.s === x.s) continue;
      seen.add(v.toLowerCase());
      out.push(v);
    }
  };
  const near = mix(pool);
  add(near.filter((y) => y.s[0] === x.s[0]));
  add(near);
  add(mix(bank));
  return out;
}

function make(x: FullForm, ask: 'full' | 'meaning', pool: FullForm[], bank: FullForm[], mix: Shuffle): TermQuestion {
  const pick = ask === 'full' ? (y: FullForm) => y.f : (y: FullForm) => y.s;
  const right = pick(x);
  const options = mix([right, ...wrongOptions(x, pick, pool, bank, mix)]);
  const prompt = ask === 'full' ? `What is the full form of ${x.s}?` : `Which term means: “${x.m}”?`;
  return { ask, prompt, options, correct: options.indexOf(right), term: x };
}

/** `count` questions from `pool` (one subject's terms). Mix alternates full form and definition questions. */
export function termQuestions(pool: FullForm[], bank: FullForm[], kind: TermKind, count: number, mix: Shuffle): TermQuestion[] {
  return mix(pool).slice(0, Math.max(1, count)).map((x, i) => {
    let ask: 'full' | 'meaning' = kind === 'mix' ? (i % 2 === 0 ? 'full' : 'meaning') : kind;
    if (ask === 'meaning' && namesItself(x)) ask = 'full';
    return make(x, ask, pool, bank, mix);
  });
}
