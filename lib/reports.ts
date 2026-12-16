// The reasons a student can give when reporting a question. The database accepts only these keys.
export const REPORT_REASONS: Record<string, string> = {
  wrong_answer: 'The answer is wrong',
  unclear: 'The question is unclear',
  typo: 'Spelling or typing mistake',
  outdated: 'Out of date',
  other: 'Something else',
};
