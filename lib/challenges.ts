// Challenge Opponents: shapes returned by the database (0049_challenges.sql) and the sums the pages show.
// No imports, so the tests can run it directly.

export type Person = { id: string; name: string; username: string | null };
export type ChallengeStatus = 'pending' | 'accepted' | 'declined' | 'in_progress' | 'completed' | 'expired' | 'cancelled';
export type Side = { attempt?: string; state: 'opened' | 'started' | 'finished' | 'not started'; score: number | null; max?: number | null };
export type ChallengeRow = {
  id: string; kind: 'full_mock' | 'paper' | 'official' | 'subject' | 'result' | 'topic'; target?: { score: number; max: number } | null; title: string; batch: number | null; questions: number; duration_sec: number;
  negative_marks: boolean; status: ChallengeStatus; role: 'sent' | 'received'; opponent: Person | null; invite_code: string | null;
  created_at: string; accept_by: string; finish_by: string; completed_at: string | null;
  decided_by: 'score' | 'correct' | 'time' | 'draw' | 'walkover' | null; won: boolean | null; rematch_of: string | null;
  me: Side | null; them: Side | null;
};
export type Totals = { score: number; max: number; correct: number; incorrect: number; skipped: number; accuracy: number | null; time: number | null };
export type Option = { key: string; en: string; hi?: string };
export type CQuestion = {
  n: number; stem_en: string; stem_hi: string | null; options: Option[]; image: string | null; marks: number;
  correct: string; why_en: string | null; why_hi: string | null; topic: string; subject: string; subject_id: string; track: string;
  mine: string | null; theirs: string | null;
};
export type ChallengeView = ChallengeRow & { result: { me: Totals; them: Totals | null; questions: CQuestion[] } | null };

const LEVELS = ['Mixed', 'More easy', 'Easy', 'Tough', 'More tough'];
export const testName = (c: Pick<ChallengeRow, 'kind' | 'title' | 'batch'>) =>
  c.kind === 'full_mock' ? 'Full mock' : c.kind === 'official' ? `PYQ: ${c.title}` : `${c.title}${c.batch ? ` · ${LEVELS[c.batch]}` : ''}`;

export const STATUS_TEXT: Record<ChallengeStatus, string> = {
  pending: 'Waiting for reply', accepted: 'Accepted', declined: 'Declined', in_progress: 'In progress',
  completed: 'Completed', expired: 'Expired', cancelled: 'Cancelled',
};

export const isOpen = (c: ChallengeRow) => c.status === 'pending' || c.status === 'accepted' || c.status === 'in_progress';

/** "Won", "Lost", "Draw" or null while it is not decided. */
export function outcome(c: Pick<ChallengeRow, 'status' | 'decided_by' | 'won'>): 'Won' | 'Lost' | 'Draw' | null {
  if (c.status !== 'completed') return null;
  if (c.decided_by === 'draw') return 'Draw';
  return c.won ? 'Won' : 'Lost';
}

/** One sentence that says how the result was decided, so students can check it. */
export function decidedText(c: Pick<ChallengeRow, 'decided_by' | 'won'>, me: Totals | null, them: Totals | null): string {
  const mins = (s: number | null) => (s === null ? '?' : `${Math.floor(s / 60)} min ${s % 60} s`);
  switch (c.decided_by) {
    case 'score': return 'Decided by marks.';
    case 'correct': return `Marks were equal (${me?.score}), so the number of correct answers decided it.`;
    case 'time': return `Marks and correct answers were equal, so the faster finish decided it (${mins(me?.time ?? null)} against ${mins(them?.time ?? null)}).`;
    case 'draw': return 'Marks, correct answers and time were all equal.';
    case 'walkover': return c.won ? 'Your opponent did not finish before the challenge closed.' : 'You did not finish before the challenge closed.';
    default: return '';
  }
}

export type Cell = 'both' | 'me' | 'them' | 'neither' | 'skipped';
export const CELL_TEXT: Record<Cell, string> = {
  both: 'Both correct', me: 'Only you correct', them: 'Only opponent correct', neither: 'Both wrong', skipped: 'Skipped by one or both',
};

/** How one question went for the two students. Unscored questions (marks 0) count as skipped. */
export function cellOf(q: Pick<CQuestion, 'mine' | 'theirs' | 'correct' | 'marks'>): Cell {
  const a = q.mine && q.marks > 0 ? q.mine === q.correct : null;
  const b = q.theirs && q.marks > 0 ? q.theirs === q.correct : null;
  if (a === true && b === true) return 'both';
  if (a === true && b !== true) return 'me';
  if (b === true && a !== true) return 'them';
  if (a === false && b === false) return 'neither';
  return 'skipped';
}

export type TopicLine = { key: string; subject: string; topic: string; n: number; mine: number; theirs: number; myAcc: number | null; theirAcc: number | null };

/** Correct answers by subject and topic for both students, biggest topics first. */
export function byTopic(qs: CQuestion[]): TopicLine[] {
  const m = new Map<string, TopicLine & { myTry: number; theirTry: number }>();
  for (const q of qs) {
    const key = `${q.subject} › ${q.topic}`;
    const l = m.get(key) ?? { key, subject: q.subject, topic: q.topic, n: 0, mine: 0, theirs: 0, myAcc: null, theirAcc: null, myTry: 0, theirTry: 0 };
    l.n += 1;
    if (q.mine) { l.myTry += 1; if (q.mine === q.correct) l.mine += 1; }
    if (q.theirs) { l.theirTry += 1; if (q.theirs === q.correct) l.theirs += 1; }
    m.set(key, l);
  }
  return [...m.values()]
    .map(({ myTry, theirTry, ...l }) => ({ ...l, myAcc: myTry ? Math.round((100 * l.mine) / myTry) : null, theirAcc: theirTry ? Math.round((100 * l.theirs) / theirTry) : null }))
    .sort((a, b) => b.n - a.n || a.key.localeCompare(b.key));
}

export type Record_ = { total: number; won: number; lost: number; draw: number; waiting: number; winPct: number | null; opponents: { person: Person; won: number; lost: number; draw: number; last: string; lastId: string }[] };

/** Totals for the history page. Win percentage counts only decided challenges (draws included). */
export function record(rows: ChallengeRow[]): Record_ {
  const done = rows.filter((r) => r.status === 'completed');
  const won = done.filter((r) => outcome(r) === 'Won').length;
  const lost = done.filter((r) => outcome(r) === 'Lost').length;
  const draw = done.filter((r) => outcome(r) === 'Draw').length;
  const opp = new Map<string, Record_['opponents'][number]>();
  for (const r of rows) {
    if (!r.opponent) continue;
    const o = opp.get(r.opponent.id) ?? { person: r.opponent, won: 0, lost: 0, draw: 0, last: r.created_at, lastId: r.id };
    const out = outcome(r);
    if (out === 'Won') o.won += 1;
    if (out === 'Lost') o.lost += 1;
    if (out === 'Draw') o.draw += 1;
    if (r.created_at > o.last) { o.last = r.created_at; o.lastId = r.id; }
    opp.set(r.opponent.id, o);
  }
  return {
    total: rows.filter((r) => r.status !== 'cancelled').length, won, lost, draw,
    waiting: rows.filter((r) => r.role === 'received' && r.status === 'pending').length,
    winPct: done.length ? Math.round((100 * won) / done.length) : null,
    opponents: [...opp.values()].sort((a, b) => b.last.localeCompare(a.last)).slice(0, 6),
  };
}

export const timeLeft = (iso: string, now = Date.now()): string => {
  const ms = new Date(iso).getTime() - now;
  if (ms <= 0) return 'closed';
  const h = Math.floor(ms / 3_600_000);
  if (h >= 48) return `${Math.floor(h / 24)} days left`;
  if (h >= 1) return `${h} h left`;
  return `${Math.max(1, Math.floor(ms / 60_000))} min left`;
};

export const minutes = (s: number | null) => (s === null ? '–' : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`);
