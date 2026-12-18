// PYQ & Question Bank: extraction, the rules in lib/qbCore.ts, and that the module's tables stay separate and locked down.
// The sample text below is made up in the board's layout; it is not taken from any paper.
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import {
  checkPaper, diffOverride, driveId, effective, extractPapers, findRepeats, grade, importanceFrom, isCopaPaper, parseCsv,
  relevanceScore, toCsv,
} from '../lib/qbCore.ts';

const PAGE1 = `MPESB 2025
View Report
Testdate 05 Mar 2025
TestSlot Shift 2
Submit
Q.No: 1
1234567
Which key saves a file?
कौन सी की फ़ाइल सेव करती है?
A
Ctrl + S
Ctrl + S
B Ctrl + PCtrl + P
C
Ctrl + O
Ctrl + O
D
Ctrl + N
Ctrl + N
Correct Ans : A
Subject : Computer Operator and Programming Assistant
Q.No: 2
1234568
A router joins which kind of networks?
राउटर किस प्रकार के नेटवर्क जोड़ता है?
A
Same networks
समान नेटवर्क`;
const PAGE2 = `B
Different networks
भिन्न नेटवर्क
CD
Correct Ans : B
Subject : Computer Operator and Programming Assistant
Q.No: 3
1234569
Which symbol joins strings with a space?
स्ट्रिंग्स जोड़ने वाला चिह्न कौन सा है?
A
B
C
DCorrect Ans : C
Subject : Computer Operator and Programming Assistant
Q.No: 4
1234570
What is 2 + 2?
2 + 2 कितना है?
A
3
3
B
4
4
C
5
5
D
6
6
Correct Ans : B
Subject : Maths
Q.No: 5
1234571
Which one is a हैकिं ग method?
निम्न में से कौन हैकिं ग विधि है?
A
Phishing
फिशिंग
B
Typing
टाइपिंग
C
Saving
सेविंग
D
Printing
प्रिंटिंग
Correct Ans :
Subject : Computer Operator and Programming Assistant`;

test('extracts questions, options, answers, pages and sections from the board layout', () => {
  const { papers, problems } = extractPapers([PAGE1, PAGE2], { file: 'sample.pdf', firstPage: 10, now: '2026-01-01T00:00:00Z' });
  assert.deepEqual(problems, []);
  assert.equal(papers.length, 1);
  const p = papers[0];
  assert.equal(p.pyq_paper.paper_id, '2025-03-05-s2');
  assert.equal(p.pyq_paper.exam_date, '2025-03-05');
  assert.equal(p.pyq_paper.shift, 'Shift 2');
  assert.ok(isCopaPaper(p));
  const [q1, q2, q3, q4, q5] = p.questions;
  assert.equal(q1.stem_en, 'Which key saves a file?');
  assert.match(q1.stem_hi, /फ़ाइल/);
  assert.deepEqual(q1.options.map((o) => o.en), ['Ctrl + S', 'Ctrl + P', 'Ctrl + O', 'Ctrl + N'], 'doubled text on the letter line is split');
  assert.equal(q1.correct, 'A');
  assert.equal(q1.pyq.official_id, '1234567');
  assert.equal(q1.pyq.page, 10);
  assert.equal(q1.pyq.confidence, 1);
  assert.equal(q2.stem_en, 'A router joins which kind of networks?', 'a question starting with "A " is not option A');
  assert.equal(q2.pyq.page, 10);
  assert.equal(q2.options.length, 4, 'merged "CD" letters are split');
  assert.ok(q2.pyq.flags.includes('option_text_missing'));
  assert.equal(q3.correct, 'C', '"DCorrect Ans" is read');
  assert.ok(q3.pyq.flags.includes('options_are_images'));
  assert.ok(q3.pyq.confidence < 0.8);
  assert.equal(q4.track, 'non_trade');
  assert.equal(q4.subject, 'maths-science');
  assert.equal(q4.topic, 'arithmetic');
  assert.equal(q5.correct, '');
  assert.equal(q5.pyq.answer_status, 'unverified', 'a missing answer is never treated as official');
  assert.match(q5.stem_hi, /हैकिंग/, 'the stray space after "िं" is rejoined');
  assert.ok(q5.pyq.flags.includes('hi_respaced'));
  assert.ok(checkPaper(JSON.parse(JSON.stringify(p))).ok, 'the extractor output passes the file check');
});

test('file check, corrections on top of the file, repeats, scoring, marking and the sheet round trip', () => {
  assert.equal(checkPaper({ format: 'x' }).ok, false);
  const base = { stem_en: 'Q?', options: [{ key: 'A', en: 'a' }, { key: 'B', en: 'b' }], correct: 'A', pyq: { no: 1 } };
  const o = diffOverride(base, { stem_en: 'Q?', options: base.options, correct: 'B' });
  assert.deepEqual(o, { correct: 'B' }, 'only real changes are stored');
  assert.equal(effective(base, o).correct, 'B');
  assert.equal(effective(base, null).correct, 'A');

  const mk = (key, paper, stem, opts) => ({ key, paper, q: { stem_en: stem, options: opts.map((en, i) => ({ key: 'ABCD'[i], en })), correct: 'A' } });
  const reps = findRepeats([
    mk('p1:1', 'p1', 'Which protocol sends email from a client to a server?', ['SMTP', 'POP3', 'FTP', 'HTTP']),
    mk('p2:7', 'p2', 'Which protocol sends email from a client to a server?', ['SMTP', 'POP3', 'FTP', 'HTTP']),
    mk('p3:9', 'p3', 'Which protocol is used to send email from client to server?', ['SMTP', 'IMAP', 'FTP', 'HTTP']),
    mk('p3:2', 'p3', 'What does RAM stand for?', ['Random access memory', 'Read access memory', 'Run all memory', 'None']),
    mk('p1:92', 'p1', 'Select the figure that will come next in the series.', ['', '', '', '']),
    mk('p2:92', 'p2', 'Select the figure that will come next in the series.', ['', '', '', '']),
  ]);
  assert.deepEqual(reps.get('p1:92'), { exact: [], similar: [], papers: [] }, 'picture questions are never called repeats');
  assert.deepEqual(reps.get('p1:1').exact, ['p2:7']);
  assert.deepEqual(reps.get('p1:1').papers.sort(), ['p2', 'p3']);
  assert.deepEqual(reps.get('p3:2').papers, []);

  const s = relevanceScore(80, 13, 2);
  assert.deepEqual(s.parts, { ai: 80, syllabus: 100, repeat: 100 });
  assert.equal(s.score, 90);
  assert.equal(importanceFrom(90, true, 0.9), 'very_high');
  assert.equal(importanceFrom(90, false, 0.9), 'not_relevant', 'out of syllabus is never important');
  assert.equal(importanceFrom(90, true, 0.3), 'needs_review', 'an unsure mapping goes to review');
  assert.equal(relevanceScore(0, 0, 0).score, 0);

  const keys = [{ key: 'a', correct: 'A' }, { key: 'b', correct: 'B' }, { key: 'c', correct: 'C' }, { key: 'd', correct: 'D' }];
  assert.deepEqual(grade(keys, { a: 'A', b: 'C', c: 'C' }), { correct: 2, wrong: 1, skipped: 1, score: 2, max: 4 }, 'no negative marking by default');
  assert.equal(grade(keys, { a: 'A', b: 'C', c: 'C' }, 0.25).score, 1.75);

  const csv = toCsv([['source', 'stem_en'], ['x', 'He said "hi", then left\nnew line'], ['y', 'हिंदी']]);
  assert.deepEqual(parseCsv(csv), [['source', 'stem_en'], ['x', 'He said "hi", then left\nnew line'], ['y', 'हिंदी']]);
  assert.deepEqual(parseCsv('source\tq_no\nabc\t3\n'), [['source', 'q_no'], ['abc', '3']], 'tab-separated rows pasted from a sheet');

  assert.equal(driveId('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view?usp=sharing'), '1AbCdEfGhIjKlMnOpQrStUvWx');
  assert.equal(driveId('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWx'), '1AbCdEfGhIjKlMnOpQrStUvWx');
  assert.equal(driveId('not a link'), null);
});

let t, admin, student, other;
before(async () => {
  t = await createDb();
  [admin, student, other] = [await t.user('qbadmin', { admin: true }), await t.user('qbstudent'), await t.user('qbother')];
});

const SHA = 'a'.repeat(64);
async function addPaper() {
  const [s] = await t.as(admin, `insert into qb_sources (paper_id, title, drive_id, file_sha256, question_count) values ('2024-10-01-s1', 'Paper 1', 'driveid-0001', $1, 3) returning id`, [SHA]);
  await t.as(admin, `insert into qb_items (source_id, qno, answer_status) values ($1, 1, 'official'), ($1, 2, 'official'), ($1, 3, 'unverified')`, [s.id]);
  return s.id;
}

test('students see only approved questions of visible papers; only admins change anything', async () => {
  const before = await t.owner(`select (select count(*) from questions)::int q, (select count(*) from attempts)::int a`);
  const src = await addPaper();
  assert.equal((await t.as(student, `select * from qb_items`)).length, 0, 'nothing is visible before approval');
  await t.as(admin, `update qb_items set status = 'approved' where source_id = $1 and qno in (1, 2)`, [src]);
  assert.equal((await t.as(student, `select * from qb_items`)).length, 2);
  await assert.rejects(t.as(admin, `update qb_items set status = 'approved' where source_id = $1 and qno = 3`, [src]), /qb_items_publish_chk/, 'an unverified answer cannot be published');
  await t.as(student, `update qb_items set status = 'rejected' where source_id = $1`, [src]);
  assert.equal((await t.owner(`select count(*)::int n from qb_items where status = 'approved'`))[0].n, 2, 'a student cannot change a decision');
  await assert.rejects(t.as(student, `insert into qb_sources (paper_id, title, drive_id, file_sha256) values ('x-y-z', 'x', 'driveid-0002', $1)`, [SHA]));
  await t.as(admin, `update qb_sources set visible = false where id = $1`, [src]);
  assert.equal((await t.as(student, `select * from qb_items`)).length, 0, 'a hidden paper hides its questions');
  await t.as(admin, `update qb_sources set visible = true where id = $1`, [src]);

  const audit = await t.as(admin, `select action, detail from qb_audit where qno = 1 order by id`);
  assert.ok(audit.some((a) => a.detail?.status), 'status changes are in the audit log');
  assert.equal((await t.as(student, `select * from qb_audit`)).length, 0);
  const after = await t.owner(`select (select count(*) from questions)::int q, (select count(*) from attempts)::int a`);
  assert.deepEqual(after, before, 'the main question bank and attempts are untouched');
});

test('attempts, answers and bookmarks belong to each student alone', async () => {
  const [{ id: src }] = await t.owner(`select id from qb_sources limit 1`);
  const [att] = await t.as(student, `insert into qb_attempts (title, mode, items) values ('PYQ: test', 'test', $1) returning id`, [[`${src}:1`, `${src}:2`]]);
  await t.as(student, `insert into qb_answers (attempt_id, source_id, qno, choice, is_correct) values ($1, $2, 1, 'A', true)`, [att.id, src]);
  await assert.rejects(t.as(other, `insert into qb_answers (attempt_id, source_id, qno, choice, is_correct) values ($1, $2, 2, 'A', true)`, [att.id, src]), 'no answers into another student\'s test');
  assert.equal((await t.as(other, `select * from qb_attempts`)).length, 0);
  assert.equal((await t.as(other, `select * from qb_answers`)).length, 0);
  await t.as(student, `update qb_attempts set status = 'submitted', correct = 1, wrong = 0, skipped = 1, score = 1 where id = $1`, [att.id]);
  await assert.rejects(t.as(student, `insert into qb_answers (attempt_id, source_id, qno, choice) values ($1, $2, 2, 'B')`, [att.id, src]), 'a submitted test is closed');
  await t.as(student, `update qb_attempts set score = 99 where id = $1`, [att.id]);
  assert.equal(Number((await t.owner(`select score from qb_attempts where id = $1`, [att.id]))[0].score), 1, 'a submitted result cannot be edited');
  await assert.rejects(t.as(student, `insert into qb_attempts (title, mode, items, negative) values ('x', 'test', $1, 0.5)`, [[`${src}:1`]]), 'negative marking is 0 or 0.25 only');

  await t.as(student, `insert into qb_bookmarks (source_id, qno) values ($1, 1)`, [src]);
  assert.equal((await t.as(student, `select * from qb_bookmarks`)).length, 1);
  assert.equal((await t.as(other, `select * from qb_bookmarks`)).length, 0);
  assert.equal((await t.as(student, `select value from qb_settings where key = 'criteria'`))[0].value.syllabus, true, 'students can read the criteria');
  await t.as(student, `update qb_settings set value = '{}' where key = 'criteria'`);
  assert.equal((await t.owner(`select value from qb_settings where key = 'criteria'`))[0].value.syllabus, true, 'only admins change settings');
});
