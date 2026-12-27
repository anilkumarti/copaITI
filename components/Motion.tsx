'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

// App-wide motion that CSS alone can't do. Styles live in app/motion.css.
// - A thin bar at the top while the next page loads.
// - Cards further down the page fade up as they scroll into view (cards already on screen are left alone).
// - Numbers in stat tiles count up the first time they're seen.
// Nothing here runs when the device asks for reduced motion.

const REVEAL = '.card, .stat, .tile, .vz-shot, [data-reveal]';
const SKIP = '.cbt, .modal-panel, .qs-modal, [data-no-reveal]';
const COUNT = '.stat .value, [data-count]';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts the first plain number in el up from 0. Stops if anything else changes the text meanwhile. */
function countUp(el: Element) {
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && /^\s*\d{1,6}(\.\d{1,2})?%?\s*$/.test(n.nodeValue ?? '')) as Text | undefined;
  if (!node) return;
  const raw = node.data;
  const m = raw.match(/(\d+(?:\.(\d+))?)/);
  if (!m) return;
  const end = Number(m[1]);
  const places = m[2]?.length ?? 0;
  if (!end) return;
  const start = performance.now();
  const ms = Math.min(900, 400 + end * 8);
  let wrote = raw;
  const step = (now: number) => {
    if (node.data !== wrote) return; // React or someone else changed it: leave it be
    const t = Math.min(1, (now - start) / ms);
    const v = end * (1 - Math.pow(1 - t, 3));
    wrote = t === 1 ? raw : raw.replace(m[1], v.toFixed(places));
    node.data = wrote;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function Motion() {
  const pathname = usePathname();
  const [bar, setBar] = useState<'idle' | 'run' | 'done'>('idle');
  const seen = useRef(new WeakSet<Element>());
  const counted = useRef(new WeakSet<Element>());

  // Top loading bar: starts on a click that leads to another page of this site, ends when the address changes.
  useEffect(() => {
    if (reduced()) return;
    let poll: ReturnType<typeof setInterval> | undefined;
    let giveUp: ReturnType<typeof setTimeout> | undefined;
    const finish = () => {
      clearInterval(poll); clearTimeout(giveUp);
      setBar((b) => (b === 'run' ? 'done' : b));
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page or a #jump
      // Files and API links (calendar, CSV exports) download instead of changing the page, so the address never changes.
      if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      const from = location.href;
      clearInterval(poll); clearTimeout(giveUp);
      setBar('run');
      poll = setInterval(() => { if (location.href !== from) finish(); }, 80);
      giveUp = setTimeout(finish, 6000);
    };
    document.addEventListener('click', onClick);
    window.addEventListener('popstate', finish);
    return () => { document.removeEventListener('click', onClick); window.removeEventListener('popstate', finish); finish(); };
  }, []);

  useEffect(() => {
    if (bar !== 'done') return;
    const t = setTimeout(() => setBar('idle'), 400);
    return () => clearTimeout(t);
  }, [bar]);

  // Scroll reveal and count-up, run again on every page and for content that streams in later.
  // Hiding uses the Web Animations API, not classes or styles, so React's markup is never touched
  // (changing it before hydration would make React complain or re-render).
  useEffect(() => {
    if (reduced() || !('IntersectionObserver' in window) || !Element.prototype.getAnimations) return;
    const main = document.querySelector('main');
    if (!main) return;

    const HIDDEN = { opacity: 0, transform: 'translateY(18px) scale(0.985)' };
    const waiting = new Map<Element, Animation>();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const count = (root: Element, tries = 0) => {
      const list = root.matches(COUNT) ? [root] : [...root.querySelectorAll(COUNT)];
      for (const c of list) {
        if (counted.current.has(c)) continue;
        // Only once React owns the node, or the changed text would not match what it hydrates.
        if (!Object.keys(c).some((k) => k.startsWith('__reactFiber$'))) {
          if (tries < 4) timers.push(setTimeout(() => count(root, tries + 1), 200));
          return;
        }
        counted.current.add(c);
        countUp(c);
      }
    };
    const show = (el: Element, delay = 0, instant = false) => {
      const cover = waiting.get(el);
      if (!cover) return;
      waiting.delete(el);
      cover.cancel();
      if (instant) return; // printing: show it as it is, at once
      // Bars, charts and other animations inside start over, so they fill as the card comes in.
      for (const a of el.getAnimations({ subtree: true })) {
        if ((a.effect as KeyframeEffect | null)?.target === el) continue;
        try { a.currentTime = -(delay + 150); a.play(); } catch {}
      }
      el.animate([HIDDEN, { opacity: 1, transform: 'none' }], { duration: 550, delay, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'backwards' });
      count(el);
    };
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        show(e.target, Math.min(k++, 5) * 60);
      }
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0 }); // 0: very tall cards can never show a set share of themselves

    const scan = () => {
      const below = innerHeight;
      main.querySelectorAll(REVEAL).forEach((el) => {
        if (seen.current.has(el)) return;
        seen.current.add(el);
        if (el.closest(SKIP) || el.parentElement?.closest(REVEAL)) return;
        const r = el.getBoundingClientRect();
        if (r.height === 0) return;
        if (r.top < below - 20) { count(el); return; } // already on screen: leave it, just count its numbers
        waiting.set(el, el.animate([HIDDEN], { fill: 'forwards' }));
        io.observe(el);
      });
    };

    const first = requestAnimationFrame(scan);
    let queued: ReturnType<typeof setTimeout> | undefined;
    const mo = new MutationObserver(() => { clearTimeout(queued); queued = setTimeout(scan, 120); });
    mo.observe(main, { childList: true, subtree: true });
    const showAll = () => [...waiting.keys()].forEach((el) => show(el, 0, true));
    window.addEventListener('beforeprint', showAll);
    return () => {
      cancelAnimationFrame(first); clearTimeout(queued); timers.forEach(clearTimeout);
      mo.disconnect(); io.disconnect();
      window.removeEventListener('beforeprint', showAll);
      waiting.forEach((cover) => cover.cancel());
    };
  }, [pathname]);

  if (bar === 'idle') return null;
  return <div className={`route-bar ${bar}`} aria-hidden="true" />;
}
