import type { Now } from './home';

// The "Do this now" box on Home gets one fixed colour per kind of task, so the same kind of test always looks the same.
export type Tone = 'mock' | 'daily' | 'challenge' | 'pyq' | 'revise' | 'mistakes' | 'scenario' | 'topic' | 'practice';

export const TONE_LABEL: Record<Tone, string> = {
  mock: 'Full mock', daily: 'Daily challenge', challenge: 'Challenge', pyq: 'Previous year questions',
  revise: 'Revision', mistakes: 'Mistakes', scenario: 'Scenario practice', topic: 'Topic study', practice: 'Practice',
};

export function attemptTone(a: { track: string; purpose: string | null; daily: boolean }): Tone {
  if (a.purpose === 'rehearsal' || a.track === 'full') return 'mock';
  if (a.daily || a.purpose === 'bonus') return 'daily';
  if (a.purpose === 'challenge') return 'challenge';
  if (a.purpose === 'official' || a.purpose === 'past') return 'pyq';
  if (a.purpose === 'review' || a.purpose === 'saved') return 'revise';
  if (a.purpose === 'mistakes' || a.purpose === 'quickset') return 'mistakes';
  if (a.purpose === 'scenario') return 'scenario';
  if (a.purpose === 'quiz') return 'topic';
  return 'practice';
}

export function nowTone(now: Now): Tone {
  if (now.kind === 'resume') return attemptTone(now.attempt);
  if (now.kind === 'daily') return 'daily';
  if (now.kind === 'weak') return 'topic';
  if (now.kind === 'revise') return 'revise';
  if (now.kind === 'mock') return 'mock';
  return 'topic';
}
