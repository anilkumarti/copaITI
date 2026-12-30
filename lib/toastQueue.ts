// Toasts that pop up together (streak, daily goal, milestones) take turns instead of stacking on top of each other.
let freeAt = 0;

// Books the next free slot of `ms` and returns how long to wait before showing.
export function nextToastSlot(ms: number): number {
  const now = Date.now();
  const start = Math.max(now, freeAt);
  freeAt = start + ms + 300;
  return start - now;
}
