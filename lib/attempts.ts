import { levelName } from '@/lib/papers';
import { shortTitle } from '@/lib/titles';

export type AttemptKind = {
  track: string;
  mode: string;
  purpose: string | null;
  daily_day?: string | null;
  batch?: number | null;
  paper?: string | null;
  topic?: string | null;
  subject?: string | null;
};

// One name for a test wherever it is listed: Home, the test screen, its result and Progress.
export function attemptTitle(a: AttemptKind): string {
  if (a.purpose === 'rehearsal') return 'Weekly rehearsal';
  if (a.track === 'full') return 'Full mock';
  if (a.daily_day) return 'Daily challenge';
  if (a.purpose === 'review') return "Today's revision";
  if (a.purpose === 'mistakes') return a.topic ? `Mistakes: ${a.topic}` : 'Mistakes';
  if (a.purpose === 'bonus') return 'Bonus question';
  if (a.purpose === 'quickset') return 'Quick set';
  if (a.purpose === 'saved') return 'Saved questions';
  if (a.purpose === 'past') return `Based on past papers${a.topic ?? a.subject ? `: ${a.topic ?? a.subject}` : ''}`;
  if (a.purpose === 'official') return a.paper ? `PYQ: ${a.paper}` : `Previous year questions${a.topic ?? a.subject ? `: ${a.topic ?? a.subject}` : ''}`;
  if (a.purpose === 'challenge') return `Challenge${a.paper ? `: ${shortTitle(a.paper)}` : ': full mock'}`;
  if (a.purpose === 'scenario') return `Scenario practice${a.subject ? `: ${a.subject}` : ''}`;
  if (a.purpose === 'quiz') return `${a.topic ?? 'Topic'} quiz${a.batch ? ` · ${levelName(a.batch)}` : ''}`;
  if (a.paper) return shortTitle(a.paper);
  return a.topic ?? a.subject ?? 'Practice test';
}
