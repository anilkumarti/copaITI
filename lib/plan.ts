// The study plan: which topics to study today, worked out fresh each day from the exam weight of each topic and what the
// student has already done. Nothing is stored, so a missed day simply moves its topics to the next one.

export type PlanTopic = { id: string; attempted: number; correct: number; subtopics: number; subtopicsDone: number; marks: number };
export type PlanInput = {
  today: string; // YYYY-MM-DD, India time
  target: string | null; // exam or finishing date
  minutes: number; // a day
  topics: PlanTopic[];
  doneToday: { topic_id: string; n: number }[]; // questions answered today, by topic
  mocksThisWeek: number;
  mockToday: boolean;
};
export type PlanStage = 'learn' | 'last-week' | 'over' | 'no-date';
export type Plan = {
  stage: PlanStage;
  daysLeft: number | null;
  today: { id: string; done: boolean }[]; // topics for today, the ones already studied first
  ahead: { id: string; day: number }[]; // the rest, with the number of days from today
  perDay: number;
  covered: number;
  total: number;
  lateCount: number; // topics that do not fit before the date at this pace
  minutesNeeded: number | null; // a day, to fit everything
  mock: 'today' | 'this-week' | 'done';
};

export const TOPIC_MINUTES = 30; // reading the note, the cards and a ten-question quiz
const COVERED_FROM = 10; // answers
const COVERED_AT = 0.8;
const QUIZ = 5; // answers in a topic today that count as studying it
export const LAST_WEEK = 7;

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);

export const isCovered = (t: PlanTopic) =>
  (t.attempted >= COVERED_FROM && t.correct / t.attempted >= COVERED_AT) || (t.subtopics > 0 && t.subtopicsDone >= t.subtopics);

// Marks the student could still gain: the topic's exam weight times the share they do not get right yet.
export const gain = (t: PlanTopic) => t.marks * (t.attempted >= 5 ? Math.max(0.1, 1 - t.correct / t.attempted) : 0.8);

export function buildPlan(p: PlanInput): Plan {
  const daysLeft = p.target ? daysBetween(p.today, p.target) : null;
  const stage: PlanStage = daysLeft === null ? 'no-date' : daysLeft < 0 ? 'over' : daysLeft <= LAST_WEEK ? 'last-week' : 'learn';
  const inExam = p.topics.filter((t) => t.marks > 0);
  const studied = new Set(p.doneToday.filter((d) => d.n >= QUIZ).map((d) => d.topic_id));
  const doneNow = inExam.filter((t) => studied.has(t.id));
  const open = inExam.filter((t) => !isCovered(t) && !studied.has(t.id)).sort((a, b) => gain(b) - gain(a) || a.id.localeCompare(b.id));

  // A third of the time goes to revision and tests; the rest is for new topics, at least one a day.
  const perDay = Math.max(1, Math.round((p.minutes * 2) / 3 / TOPIC_MINUTES));
  const left = Math.max(0, perDay - doneNow.length);
  const todayOpen = stage === 'last-week' || stage === 'over' ? [] : open.slice(0, left);
  const rest = stage === 'last-week' || stage === 'over' ? [] : open.slice(left);

  // Topics are finished before the last week, which is kept for mocks and revision.
  const learnDays = daysLeft === null ? null : Math.max(0, daysLeft - LAST_WEEK);
  const ahead = rest.map((t, i) => ({ id: t.id, day: 1 + Math.floor(i / perDay) }));
  const lateCount = learnDays === null ? 0 : ahead.filter((a) => a.day > learnDays).length;
  const minutesNeeded = lateCount > 0 && learnDays !== null ? Math.ceil(((open.length / Math.max(1, learnDays + 1)) * TOPIC_MINUTES * 1.5) / 5) * 5 : null;

  const weekday = new Date(`${p.today}T00:00:00Z`).getUTCDay();
  const perWeek = stage === 'last-week' ? 2 : 1;
  const mock = p.mockToday || p.mocksThisWeek >= perWeek ? 'done' : stage === 'last-week' || weekday === 0 ? 'today' : 'this-week';

  return {
    stage, daysLeft, perDay, lateCount, minutesNeeded, mock,
    today: [...doneNow.map((t) => ({ id: t.id, done: true })), ...todayOpen.map((t) => ({ id: t.id, done: false }))],
    ahead,
    covered: inExam.filter(isCovered).length,
    total: inExam.length,
  };
}

// What the last week before the exam is for. Two mocks, then only things already studied.
export const LAST_WEEK_PLAN: { day: number; what: string; href: string; action: string }[] = [
  { day: 7, what: 'Full mock 1, at the time of your real exam if you can', href: '/practice#mock', action: 'Full mock' },
  { day: 6, what: 'Review every question you missed in that mock', href: '/progress#tests', action: 'Open the result' },
  { day: 5, what: 'Mistakes and due revision', href: '/revise', action: 'Revise' },
  { day: 4, what: 'Full mock 2. Aim for no blanks', href: '/practice#mock', action: 'Full mock' },
  { day: 3, what: 'Review the second mock, then confused pairs and full forms', href: '/drills', action: 'Trainers' },
  { day: 2, what: 'Cheat sheet: commands, shortcuts and formulas', href: '/cheatsheet', action: 'Cheat sheet' },
  { day: 1, what: 'Light revision only. Check your admit card, ID and route, and sleep early', href: '/revise', action: 'Revise' },
];
