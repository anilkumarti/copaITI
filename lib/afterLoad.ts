// Runs fn once the page has finished loading and the browser is idle, so extras (badge counts, pop-ups,
// the "online now" count) never hold up the first screen. `wait` adds a further pause in milliseconds.
// Returns a function that cancels it if it has not run yet.
export function afterLoad(fn: () => void, wait = 0): () => void {
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let idleId: number | undefined;
  const run = () => {
    if (done) return;
    done = true;
    fn();
  };
  const schedule = () => {
    timer = setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') idleId = window.requestIdleCallback(run, { timeout: 2000 });
      else run();
    }, wait);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
  return () => {
    done = true;
    window.removeEventListener('load', schedule);
    if (timer) clearTimeout(timer);
    if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
  };
}
