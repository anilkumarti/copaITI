'use client';

import { chatGptUrl } from '@/lib/aiImprove';
import { cleanHeading, explorePrompt, type ExploreContext } from '@/lib/explorePrompt';

// "Explore in ChatGPT" beside a note heading. The long link is built only when the student reaches for it
// (a tap, a click, keyboard focus or a long-press), so a note with many sections stays light.
export default function ExploreGpt({ heading, ctx, excerpt }: { heading: string; ctx: ExploreContext; excerpt: string }) {
  const url = () => chatGptUrl(explorePrompt(heading, ctx, excerpt)) ?? 'https://chatgpt.com/';
  const arm = (a: HTMLAnchorElement) => { if (a.href === 'https://chatgpt.com/') a.href = url(); };
  return (
    <a
      className="nb-gpt" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer"
      title="Open ChatGPT with a ready prompt that teaches this topic in depth"
      aria-label={`Explore ${cleanHeading(heading)} in ChatGPT (opens in a new tab)`}
      onPointerDown={(e) => arm(e.currentTarget)} onFocus={(e) => arm(e.currentTarget)} onClick={(e) => arm(e.currentTarget)}
    >
      Explore in ChatGPT <span aria-hidden="true">↗</span>
    </a>
  );
}
