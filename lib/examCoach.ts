// The two-pass plan for a long timed test with no negative marks: easy questions first, then the marked ones, then no blanks.

type Progress = { total: number; seen: number; blanks: number; marked: number; remaining: number; duration: number };
export type CoachStep = { title: string; text: string; tone: '' | 'warn' | 'last'; go: 'open' | 'blank' | null };

const LAST_SEC = 600; // the final minutes are for filling blanks
const FIRST_PASS_SHARE = 0.62; // of the whole time, about 45 seconds a question

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function coachStep({ total, seen, blanks, marked, remaining, duration }: Progress): CoachStep {
  const minutes = Math.ceil(remaining / 60);
  if (remaining <= LAST_SEC) {
    return blanks > 0
      ? { title: `Last ${plural(minutes, 'minute', 'minutes')}.`, text: `${plural(blanks, 'question is', 'questions are')} blank. Fill every one: a wrong answer costs nothing.`, tone: 'last', go: 'blank' }
      : { title: 'No blanks left.', text: marked > 0 ? `Use the time to check ${plural(marked, 'marked question', 'marked questions')}.` : 'You can submit.', tone: '', go: marked > 0 ? 'open' : null };
  }
  if (seen < total) {
    const expected = Math.min(total, Math.floor(((duration - remaining) / (duration * FIRST_PASS_SHARE)) * total));
    const behind = expected - seen;
    return behind > 5
      ? { title: 'First pass.', text: `${seen} of ${total} seen, about ${behind} behind. Mark the hard ones and move on.`, tone: 'warn', go: null }
      : { title: 'First pass.', text: `${seen} of ${total} seen. Answer what you know, mark the rest.`, tone: '', go: null };
  }
  if (blanks + marked > 0) {
    const parts = [blanks > 0 ? `${blanks} blank` : '', marked > 0 ? `${marked} marked` : ''].filter(Boolean).join(', ');
    return { title: 'Second pass.', text: `${parts}. Go back to these only.`, tone: '', go: 'open' };
  }
  return { title: 'All answered.', text: 'Check any you were unsure of, or submit.', tone: '', go: null };
}

// The next question after `from` that is blank, or (for 'open') blank or marked for review. Wraps round to the start.
export function nextOpen(answers: ({ key: string | null; marked: boolean } | undefined)[], from: number, what: 'blank' | 'open'): number | null {
  for (let step = 1; step <= answers.length; step += 1) {
    const i = (from + step) % answers.length;
    const a = answers[i];
    if (!a?.key || (what === 'open' && a.marked)) return i;
  }
  return null;
}
