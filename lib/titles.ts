// Paper titles were written as file names. Students see the short form; the size, time and level are shown as tags.
export const shortTitle = (title: string) =>
  title
    .replace(/\s*-\s*PYQ-inspired practice set 1\b/i, '')
    .replace(/\s*-\s*PYQ-inspired practice set (\d+)\b/i, ', set $1')
    .replace(/\s*\(original\)/i, '')
    .replace(/\s*-\s*MP ITI Training Officer \(COPA\)/i, '')
    .replace(/\s*-\s*\d+ Questions\b/i, '')
    .replace(/\s+-\s+/g, ': ')
    .trim() || title;
