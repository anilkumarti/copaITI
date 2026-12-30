import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanHeading, explorePrompt, sectionExcerpt } from '../lib/explorePrompt.ts';
import { chatGptUrl } from '../lib/aiImprove.ts';

test('the heading loses its numbering and marks', () => {
  assert.equal(cleanHeading('5. Ethernet naming'), 'Ethernet naming');
  assert.equal(cleanHeading('**CPU** and `ALU`'), 'CPU and ALU');
  assert.equal(cleanHeading('A) Bus topology'), 'Bus topology');
  assert.equal(cleanHeading('802.11 standards'), '802.11 standards', 'a number that is part of the name stays');
});

test('the excerpt is the section text without Markdown, cut short at a word', () => {
  const lines = ['Read **10BASE-T** as 10 Mbps.', '', '| Name | Speed |', '|---|---|', '| 10BASE5 | 10 Mbps |', '- **RJ-45** plug'];
  assert.equal(sectionExcerpt(lines), 'Read 10BASE-T as 10 Mbps. Name Speed 10BASE5 10 Mbps RJ-45 plug');
  const long = sectionExcerpt([Array.from({ length: 300 }, (_, i) => `word${i}`).join(' ')]);
  assert.ok(long.length <= 705 && long.endsWith(' …'), long.slice(-20));
});

test('the prompt is about this topic, for the COPA exam, with every part asked for', () => {
  const p = explorePrompt('5. Ethernet naming', { topic: 'Transmission media and cables', subject: 'Networking and internet' }, 'Read 10BASE-T as 10 Mbps, baseband, twisted pair.');
  for (const want of ['MP ITI Training Officer (COPA) 2027', 'DGT/CTS', '"Ethernet naming" (part of "Transmission media and cables")', 'Networking and internet → Transmission media and cables',
    '10BASE-T', 'fundamentals', 'analogies', 'tables, diagrams, flowcharts', 'real images', 'misconceptions', 'MCQs', 'not textbook-long', 'unrelated topics'])
    assert.ok(p.includes(want), want);
  const whole = explorePrompt('Ethernet', { topic: 'Ethernet' });
  assert.ok(whole.includes('"Ethernet".') && !whole.includes('part of') && !whole.includes('notes say'), 'no repeats when the heading is the topic');
});

test('a prompt for a long Hindi section still fits in a ChatGPT link', () => {
  const hindi = sectionExcerpt(['ईथरनेट केबल और कनेक्टर '.repeat(80)]);
  assert.ok(chatGptUrl(explorePrompt('ईथरनेट', { topic: 'संचरण माध्यम', subject: 'नेटवर्किंग' }, hindi)));
});

test('a section excerpt leaves out interactive tools and their "Try it" line', () => {
  const ex = sectionExcerpt(['Battery care matters.', '', 'Try it: laptop or desktop, and the mobile terms.', '', '{{tool:laptop}}', '', 'Try it: this line has no tool after it.']);
  assert.equal(ex, 'Battery care matters. Try it: this line has no tool after it.');
});
