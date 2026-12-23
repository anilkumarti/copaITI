// Practice questions inside a note are written as three lines:
//   **Q1 (Easy).** Which tool gets and cleans data?
//   - A) Goal Seek  B) Power Query  C) Macro Recorder  D) Format Painter
//   - **Answer: B.** Optional reason.
// This turns them into data the note page can show as tap-to-answer questions.

export type NoteQuizQuestion = {
  n: number;
  level: string;
  stem: string;
  options: { letter: string; text: string }[];
  answer: string;
  reason: string;
};

const HEAD = /^\*\*Q(\d+)\s*(?:\(([^)]*)\))?\.?\*\*\s*(.+)$/;
const OPTIONS = /^\s*[-*•]\s+A\)\s/;
const ANSWER = /^\s*[-*•]\s+\*\*Answer:\s*([A-E])\.?\*\*\s*(.*)$/;

// Returns the question and how many lines it used, or null when the lines are not in that shape.
export function readNoteQuestion(lines: string[], at: number): { q: NoteQuizQuestion; used: number } | null {
  const head = lines[at]?.match(HEAD);
  if (!head || !OPTIONS.test(lines[at + 1] ?? '')) return null;
  const ans = (lines[at + 2] ?? '').match(ANSWER);
  if (!ans) return null;
  // Options are separated by two or more spaces before the next "B)", "C)" ...
  const raw = lines[at + 1].replace(/^\s*[-*•]\s+/, '');
  const options = raw.split(/\s{2,}(?=[B-E]\)\s)/).map((part) => {
    const m = part.match(/^([A-E])\)\s+(.*)$/);
    return m ? { letter: m[1], text: m[2].trim() } : null;
  });
  if (options.some((o) => !o) || options.length < 2) return null;
  const opts = options as { letter: string; text: string }[];
  if (opts.some((o, i) => o.letter !== 'ABCDE'[i]) || !opts.some((o) => o.letter === ans[1])) return null;
  return {
    q: { n: Number(head[1]), level: head[2]?.trim() ?? '', stem: head[3].trim(), options: opts, answer: ans[1], reason: ans[2].trim() },
    used: 3,
  };
}

// The words Read Aloud says for one question (the answer is not read out).
export const questionSpeech = (q: NoteQuizQuestion) =>
  `Question ${q.n}. ${q.stem} ${q.options.map((o) => `${o.letter}: ${o.text}`).join('. ')}.`;
