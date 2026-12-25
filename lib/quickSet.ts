// The next question still to answer after the one at `from`, going round to the start. -1 when all are answered.
export function nextOpen(qs: { correct_key: string | null }[], from: number): number {
  for (let i = 1; i <= qs.length; i++) {
    const j = (from + i) % qs.length;
    if (!qs[j].correct_key) return j;
  }
  return -1;
}
