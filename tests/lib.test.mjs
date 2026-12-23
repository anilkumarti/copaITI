// Rules that live in the app rather than the database: exam weights, mock averages, the study plan and the exam coach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOPIC_MARKS, marksLabel, subjectMarks, topicMarks } from '../lib/examWeights.ts';
import { mockHeadline, summariseMocks } from '../lib/mocks.ts';
import { buildPlan } from '../lib/plan.ts';
import { coachStep, nextOpen } from '../lib/examCoach.ts';

test('exam weights add up to 100 and match the full mock', () => {
  const sql = readFileSync(new URL('../supabase/migrations/0041_exam_weights.sql', import.meta.url), 'utf8');
  const plan = {};
  for (const [, slug, n] of sql.matchAll(/\(\s*\d+,\s*'(?:trade|non_trade)',\s*'([a-z-]+)',\s*(?:null|'[a-z-]+'),\s*(\d+)\)/g)) plan[slug] = (plan[slug] ?? 0) + Number(n);
  assert.equal(Object.values(plan).reduce((a, b) => a + b, 0), 100);
  for (const [slug, n] of Object.entries(plan)) assert.equal(subjectMarks(slug), n, slug);
  assert.equal(Math.round(Object.keys(TOPIC_MARKS).reduce((a, s) => a + subjectMarks(s), 0)), 100);
  assert.equal(topicMarks('word-ppt', 'word'), 9);
  assert.equal(marksLabel(0), 'Not in the syllabus');
  assert.equal(marksLabel(1.2), 'About 1 mark');
});

const mock = (score, answered = 100) => ({ id: `m${score}-${answered}`, at: '2026-12-01', score, max: 100, sec: 7000, blank: 100 - answered, answered,
  trade: Math.round(score * 0.75), trade_total: 75, general: Math.round(score * 0.25), general_total: 25,
  subjects: [{ id: 's1', name: 'Networking', track: 'trade', correct: 3, total: 12 }, { id: 's2', name: 'Reasoning', track: 'non_trade', correct: 5, total: 6 }] });

test('mock results: nothing is averaged before two real mocks, and abandoned ones do not count', () => {
  assert.equal(mockHeadline(summariseMocks([])), 'Take a full mock to see where you stand');
  assert.equal(mockHeadline(summariseMocks([mock(58)])), 'You scored 58 in your first full mock');
  assert.equal(summariseMocks([mock(58), mock(3, 12)]).average, null);
  const s = summariseMocks([mock(66), mock(60), mock(57), mock(50), mock(48), mock(2, 4)]);
  assert.equal(mockHeadline(s), 'Your last three mocks averaged 61');
  assert.equal(s.change, 12);
  assert.equal(s.skipped, 1);
  assert.deepEqual(s.scores.map((x) => x.score), [48, 50, 57, 60, 66]);
  assert.equal(s.weakest[0].name, 'Networking');
  assert.equal(s.weakest[0].pct, 25);
});

const topic = (id, marks, attempted = 0, correct = 0, extra = {}) => ({ id, marks, attempted, correct, subtopics: 4, subtopicsDone: 0, ...extra });
const base = { today: '2026-12-16', target: '2027-01-15', minutes: 60, doneToday: [], mocksThisWeek: 0, mockToday: false };

test('study plan: heavy and weak topics first, covered topics and AI tools left out', () => {
  const plan = buildPlan({ ...base, minutes: 90, topics: [topic('light', 1), topic('heavy', 7), topic('strong', 5, 20, 18), topic('weak', 5, 20, 8), topic('ai', 0), topic('ticked', 6, 0, 0, { subtopicsDone: 4 })] });
  assert.equal(plan.stage, 'learn');
  assert.deepEqual(plan.today.map((t) => t.id), ['heavy', 'weak']);
  assert.deepEqual(plan.ahead, [{ id: 'light', day: 1 }]);
  assert.equal(plan.covered, 2);
  assert.equal(plan.total, 5);
  assert.equal(plan.mock, 'this-week');
});

test('study plan: a topic studied today stays on the list as done, and one quiz does not bring extra work', () => {
  const plan = buildPlan({ ...base, topics: [topic('a', 7, 10, 6), topic('b', 5), topic('c', 3)], doneToday: [{ topic_id: 'a', n: 10 }, { topic_id: 'c', n: 2 }] });
  assert.equal(plan.perDay, 1);
  assert.deepEqual(plan.today, [{ id: 'a', done: true }]);
  assert.deepEqual(plan.ahead.map((t) => t.id), ['b', 'c']);
});

test('study plan: says how many topics do not fit and the minutes that would', () => {
  const topics = Array.from({ length: 40 }, (_, i) => topic(`t${String(i).padStart(2, '0')}`, 2));
  const plan = buildPlan({ ...base, minutes: 30, topics });
  assert.equal(plan.daysLeft, 30);
  assert.equal(plan.lateCount, 16); // today and 23 more days before the last week
  assert.equal(plan.minutesNeeded, 75);
  assert.equal(buildPlan({ ...base, minutes: plan.minutesNeeded, topics }).lateCount, 0);
});

test('study plan: the last week is mocks and revision, with no new topics', () => {
  const plan = buildPlan({ ...base, target: '2026-12-22', topics: [topic('a', 7)] });
  assert.equal(plan.stage, 'last-week');
  assert.deepEqual(plan.today, []);
  assert.equal(plan.mock, 'today');
  assert.equal(buildPlan({ ...base, target: '2026-12-22', mocksThisWeek: 2, topics: [] }).mock, 'done');
  assert.equal(buildPlan({ ...base, target: '2026-12-10', topics: [] }).stage, 'over');
  assert.equal(buildPlan({ ...base, target: null, topics: [topic('a', 7)] }).today.length, 1);
});

test('exam coach: two passes, then no blanks in the last ten minutes', () => {
  const at = (o) => coachStep({ total: 100, seen: 40, blanks: 65, marked: 3, remaining: 5400, duration: 7200, ...o });
  assert.equal(at({}).title, 'First pass.');
  assert.equal(at({ seen: 20, remaining: 4800 }).tone, 'warn');
  assert.equal(at({ seen: 100, blanks: 8 }).go, 'open');
  assert.deepEqual([at({ remaining: 500 }).go, at({ remaining: 500 }).tone], ['blank', 'last']);
  assert.equal(at({ remaining: 500, blanks: 0 }).go, 'open');
  assert.equal(at({ remaining: 500, blanks: 0, marked: 0 }).go, null);
});

test('exam coach: next blank and next question to review wrap round to the start', () => {
  const list = [{ key: 'A', marked: true }, { key: null, marked: false }, { key: 'B', marked: false }, undefined];
  assert.equal(nextOpen(list, 1, 'blank'), 3);
  assert.equal(nextOpen(list, 3, 'blank'), 1);
  assert.equal(nextOpen(list, 3, 'open'), 0);
  assert.equal(nextOpen([{ key: 'A', marked: false }], 0, 'open'), null);
});

test('trainers: every question has one right answer among different options', async () => {
  const { menuQuiz, pairQuiz, fullFormQuiz, MENUS, TABS_OF, comboOf, KEYS } = await import('../lib/trainers.ts');
  const same = (l) => [...l];
  for (const q of [...menuQuiz(same), ...pairQuiz(same), ...fullFormQuiz(same, (await import('../lib/fullForms.ts')).FULL_FORM_BANK.map((x) => [x.s, x.f]))]) {
    assert.equal(new Set(q.options).size, q.options.length, q.prompt);
    assert.ok(q.options[q.correct], q.prompt);
  }
  for (const m of MENUS) assert.ok(TABS_OF[m.app].includes(m.tab), m.what);
  const ev = (key, code, o = {}) => ({ key, code, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...o });
  assert.equal(comboOf(ev('c', 'KeyC', { ctrlKey: true })), 'Ctrl+C');
  assert.equal(comboOf(ev('F5', 'F5', { shiftKey: true })), 'Shift+F5');
  assert.equal(comboOf(ev('≠', 'Equal', { altKey: true })), 'Alt+=');
  assert.equal(comboOf(ev('Control', 'ControlLeft', { ctrlKey: true })), null);
  assert.equal(new Set(KEYS.map((k) => k.keys)).size, KEYS.length);
});

test('ask this note: an answer needs a line that is really in the note', async () => {
  const { findNoteLine } = await import('../lib/noteLine.ts');
  const note = '## Facts\n- **Gateway**: joins networks that use different protocols.\n| Port | Use |\n| --- | --- |\n| 443 | HTTPS |\n';
  assert.equal(findNoteLine(note, 'Gateway: joins networks that use different protocols'), 'Gateway: joins networks that use different protocols.');
  assert.equal(findNoteLine(note, '| 443 | HTTPS |'), '443 · HTTPS');
  assert.equal(findNoteLine(note, 'A gateway is a firewall'), null);
  assert.equal(findNoteLine(note, 'it'), null);
});

test('paper titles are shortened for students', async () => {
  const { shortTitle } = await import('../lib/titles.ts');
  assert.equal(shortTitle('MySQL - PYQ-inspired practice set 1 (original)'), 'MySQL');
  assert.equal(shortTitle('Computer Hardware - MP ITI Training Officer (COPA) - 100 Questions'), 'Computer Hardware');
  assert.equal(shortTitle('Computer Hardware - Practice Set 2 (Assembly, Troubleshooting, Devices) - 102 Questions'), 'Computer Hardware: Practice Set 2 (Assembly, Troubleshooting, Devices)');
});

test('sheets: only Google Sheets links are read', async () => {
  const { csvUrl, isGoogleFile } = await import('../lib/googleSheet.ts');
  const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  assert.equal(csvUrl(`https://docs.google.com/spreadsheets/d/${id}/edit?gid=12#gid=12`), `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=12`);
  for (const bad of ['http://docs.google.com/spreadsheets/d/' + id, 'https://docs.google.com.evil.test/spreadsheets/d/' + id, 'https://evil.test/?u=https://docs.google.com/spreadsheets/d/' + id, 'https://docs.google.com/document/d/' + id, 'http://169.254.169.254/', '']) assert.equal(csvUrl(bad), null, bad);
  assert.ok(isGoogleFile(new URL('https://doc-0c-sheets.googleusercontent.com/export/x')));
  assert.ok(!isGoogleFile(new URL('https://accounts.google.com/login')));
  assert.ok(!isGoogleFile(new URL('https://evilgoogleusercontent.com/x')));
});

test('sheets: one bad row does not stop the others', async () => {
  const { readSheet } = await import('../lib/sheetImport.ts');
  const r = readSheet('subject,topic,question,A,B,C,D,correct\npython,basics,What is 1+1?,1,2,3,4,2\npython,basics,,1,2,3,4,A\npython,basics,"Gap, here",1,,3,4,A\n');
  assert.equal(r.headerError, null);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].q.correct, 'B');
  assert.deepEqual(r.rejected.map((x) => x.line), [3, 4]);
  assert.match(readSheet('a,b\n1,2').headerError, /Missing column/);
});
