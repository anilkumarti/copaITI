// PYQ Bank: reading a candidate response sheet (the 2026 online-exam layout).
// The sample below is made up in that layout, with a fake name and roll number; it is not taken from any paper.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPaper, extractResponseSheet, isCopaPaper, isResponseSheet, ocrEnglish, ocrKeep, splitSlash } from '../lib/qbCore.ts';

const SHEET = `PLEASE DO NOT REFRESH THIS PAGE...
ITI TO RT 2026 15 MAR SH1
(Candidate Response Sheet)
Roll Number 9999000011112
Name of the
Candidate TEST PERSON SAMPLE
Examination Name ITITO 2026 Paper F 15 Mar 2026 S1
Exam Date & Time 15-03-2026 10:00:00
Section : SECTION A,
Question ID:- 100001
Which gas do plants take in for photosynthesis?
प्रकाश संश्लेषण के लिए पौधे कौन सी गैस लेते हैं?
Options:-
▪
Oxygen / ऑक्सीजन
, Option ID :- 500001,
▪
Carbon dioxide / कार्बन डाइऑक्साइड
, Option ID :- 500002,
▪
Nitrogen / नाइट्रोजन
, Option ID :- 500003,
▪
Helium / हीलियम
, Option ID :- 500004,
Answer Given by Candidate:-
Oxygen / ऑक्सीजन
, Option ID : -500001
Correct Answer :-
Carbon dioxide / कार्बन डाइऑक्साइड
Option ID :- 500002
Section : SECTION B,
Question ID:- 100101
Which command lists files in Linux?
लिनक्स में फ़ाइलों की सूची कौन सा कमांड दिखाता है?
Options:-
▪
ls / ls
, Option ID :- 500101,
▪
cd / cd
, Option ID :- 500102,
▪
The command that prints the working directory of the current shell /
वर्तमान शेल की कार्यशील निर्देशिका दिखाने वाला कमांड
, Option ID :- 500103,
▪
mkdir / mkdir
, Option ID :- 500104,
PLEASE DO NOT REFRESH THIS PAGE...
ITI TO RT 2026 15 MAR SH1
Roll Number 9999000011112
Name of the
Candidate TEST PERSON SAMPLE
Answer Given by Candidate:-
Not Answered
Correct Answer :-
ls / ls
Option ID :- 500101
Question ID:- 100102
Which picture shows a router?
कौन सा चित्र राउटर दिखाता है?
Options:-
▪
, Option ID :- 500201,
▪
, Option ID :- 500202,
▪
, Option ID :- 500203,
▪
, Option ID :- 500204,
Correct Answer :-
Option ID :- 500203`;

test('a response sheet is read into one paper with official answers, and the candidate is never kept', () => {
  assert.equal(isResponseSheet(SHEET), true);
  const { papers, problems } = extractResponseSheet([SHEET], { file: 'sheet.pdf', now: '2026-12-22T00:00:00Z' });
  assert.deepEqual(problems, []);
  assert.equal(papers.length, 1);
  const p = papers[0];
  assert.equal(p.pyq_paper.paper_id, '2026-03-15-s1-f');
  assert.equal(p.pyq_paper.exam_date, '2026-03-15');
  assert.equal(p.pyq_paper.shift, 'Shift 1');
  assert.equal(p.pyq_paper.year, 2026);
  assert.match(p.title, /15 Mar 2026 Shift 1 · Paper F \(COPA\)/);
  assert.equal(isCopaPaper(p), true);
  const json = JSON.stringify(p);
  assert.ok(!json.includes('TEST PERSON'), 'name removed');
  assert.ok(!json.includes('9999000011112'), 'roll number removed');
  assert.ok(!/Answer Given/i.test(json));

  const [g, t1, t2] = p.questions;
  assert.equal(g.track, 'non_trade');
  assert.equal(g.pyq.official_id, '100001');
  assert.equal(g.stem_en, 'Which gas do plants take in for photosynthesis?');
  assert.ok(g.stem_hi?.startsWith('प्रकाश'));
  assert.deepEqual(g.options.map((o) => o.en), ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Helium']);
  assert.equal(g.options[1].hi, 'कार्बन डाइऑक्साइड');
  assert.equal(g.correct, 'B');
  assert.equal(g.pyq.answer_status, 'official');
  assert.equal(p.pyq_paper.answer_key, 'provisional');
  assert.deepEqual(g.pyq.flags, []);

  assert.equal(t1.track, 'trade');
  assert.match(t1.pyq.section ?? '', /COPA trade/);
  assert.equal(t1.options[0].en, 'ls');
  assert.equal(t1.options[2].en, 'The command that prints the working directory of the current shell');
  assert.ok(t1.options[2].hi?.startsWith('वर्तमान'));
  assert.equal(t1.correct, 'A');
  assert.ok(t1.pyq.confidence >= 0.8);

  // Picture options: the answer is still known, but the question is flagged for an admin to fix before it can be approved.
  assert.equal(t2.correct, 'C');
  assert.ok(t2.pyq.flags.includes('options_are_images'));
  assert.ok(t2.pyq.confidence < 0.8);

  assert.equal(checkPaper(p).ok, true);
});

test('an unknown paper code is not called COPA', () => {
  const other = SHEET.replace('Paper F', 'Paper R');
  const { papers, problems } = extractResponseSheet([other], { file: 'x.pdf' });
  assert.equal(isCopaPaper(papers[0]), false);
  assert.ok(problems.some((m) => /not confirmed/.test(m)));
  const named = extractResponseSheet([other], { file: 'x.pdf', trade: 'COPA' });
  assert.equal(isCopaPaper(named.papers[0]), true);
});

test('options split into English and Hindi', () => {
  assert.deepEqual(splitSlash('SSD / एसएसडी'), { en: 'SSD', hi: 'एसएसडी', clean: true });
  assert.deepEqual(splitSlash('a / b / ए / बी'), { en: 'a / b', hi: 'ए / बी', clean: true });
  assert.deepEqual(splitSlash('45'), { en: '45', hi: '', clean: true });
  assert.equal(splitSlash('केवल हिंदी').clean, false);
});

test('text read from pictures keeps the English and drops noise', () => {
  assert.equal(ocrEnglish('decrease / aC+i'), 'decrease');
  assert.equal(ocrEnglish('14.55% profit/14.55% MH'), '14.55% profit');
  assert.equal(ocrEnglish('TCP/IP'), 'TCP/IP');
  assert.equal(ocrEnglish('SRAM'), 'SRAM');
  assert.equal(ocrKeep('h tàn tan ta tin'), false);
  assert.equal(ocrKeep('GET IT ON'), false);
  assert.equal(ocrKeep('* dda247'), false);
  assert.equal(ocrKeep('A'), false);
  assert.equal(ocrKeep('Which of the following is NOT a type of RAM?'), true);

  const pictureText = SHEET.split('\n').filter((l) => !/[\u0900-\u097F]/.test(l) || / \/ /.test(l)).join('\n');
  const { papers } = extractResponseSheet([pictureText], { file: 'p.pdf', ocr: true });
  const q = papers[0].questions[0];
  assert.equal(q.stem_en, 'Which gas do plants take in for photosynthesis?');
  assert.equal(q.stem_hi, undefined);
  assert.equal(q.options[1].en, 'Carbon dioxide');
  assert.equal(q.correct, 'B');
  assert.ok(q.pyq.flags.includes('ocr_text'));
  assert.ok(!JSON.stringify(papers[0]).includes('TEST PERSON'));
});
