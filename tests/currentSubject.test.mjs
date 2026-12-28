import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentFirst, currentSubjects, previousSubject, topicToRevise } from '../lib/currentSubject.ts';

const T = (topic_id, subject_id, cards = 10) => ({ topic_id, subject_id, cards });
const topics = [T('word1', 'word'), T('word2', 'word'), T('net1', 'net'), T('net2', 'net'), T('net3', 'net', 0), T('hw1', 'hw'), T('hw2', 'hw')];
const act = (o) => new Map(Object.entries(o).map(([k, [recent, earlier]]) => [k, { recent, earlier }]));

test('the "Currently studying" choice decides the current subject', () => {
  assert.deepEqual(currentSubjects(topics, ['net'], act({ hw1: [40, 0] })), ['net']);
  assert.deepEqual(currentSubjects(topics, ['gone', 'net'], null), ['net'], 'a subject that no longer exists is ignored');
});

test('with none chosen, last week\'s practice decides, then today\'s', () => {
  assert.deepEqual(currentSubjects(topics, [], act({ net1: [12, 0], net2: [3, 0], hw1: [6, 0], word1: [2, 0] })), ['net', 'hw']);
  assert.deepEqual(currentSubjects(topics, [], act({ word1: [2, 0] }), ['hw2']), ['hw'], 'a couple of answers is not enough; today counts');
  assert.deepEqual(currentSubjects(topics, [], null, []), []);
});

test('the previous subject is the one studied most before last week, never the current one', () => {
  const a = act({ net1: [10, 9], hw1: [0, 4], hw2: [0, 3], word1: [0, 2] });
  assert.equal(previousSubject(topics, ['net'], a), 'hw');
  assert.equal(previousSubject(topics, ['net', 'hw'], a), 'word');
  assert.equal(previousSubject(topics, ['net'], act({ hw1: [0, 0.4] })), null, 'too little to count');
});

test('lists put the current subject first but keep room for the rest', () => {
  const list = [T('word1', 'word'), T('hw1', 'hw'), T('net1', 'net'), T('word2', 'word'), T('net2', 'net'), T('net3', 'net')];
  assert.deepEqual(currentFirst(list, ['net'], 3, 2).map((t) => t.topic_id), ['net1', 'net2', 'word1']);
  assert.deepEqual(currentFirst(list, [], 3, 2).map((t) => t.topic_id), ['word1', 'hw1', 'net1'], 'nothing current: order unchanged');
  assert.deepEqual(currentFirst(list.filter((t) => t.topic_id !== 'net2' && t.topic_id !== 'net3'), ['net'], 3, 2).map((t) => t.topic_id), ['net1', 'word1', 'hw1'], 'fills up when the subject has few left');
});

test('quick revision opens the topic studied most recently, with cards', () => {
  assert.equal(topicToRevise(topics, ['net'], act({ net1: [2, 0], net2: [9, 0], net3: [20, 0] }), 'recent')?.topic_id, 'net2', 'a topic with no cards is skipped');
  assert.equal(topicToRevise(topics, ['net'], null, 'recent', [T('word1', 'word'), T('net2', 'net')])?.topic_id, 'net2', 'no activity: the first fallback in the subject');
  assert.equal(topicToRevise(topics, ['hw'], act({ hw1: [0, 1], hw2: [0, 5] }), 'earlier')?.topic_id, 'hw2');
});

test('a test starts on the current-subject topic answered most this week', async () => {
  const { recentTopic } = await import('../lib/currentSubject.ts');
  const a = act({ net1: [3, 0], net2: [8, 0], hw1: [20, 0] });
  assert.equal(recentTopic(topics, ['net'], a)?.topic_id, 'net2');
  assert.equal(recentTopic(topics, ['net'], a, (t) => t.topic_id !== 'net2')?.topic_id, 'net1', 'a topic with no questions is skipped');
  assert.equal(recentTopic(topics, ['word'], a), undefined, 'nothing answered: no topic, so the whole subject');
});
