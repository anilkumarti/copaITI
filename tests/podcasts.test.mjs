// Podcasts: the Drive helpers, the player's rules, and that episodes and listening progress are locked down.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { before, test } from 'node:test';
import { createDb } from './db.mjs';
import {
  SPEEDS, audioType, byTitle, clock, driveIdFrom, extFor, guessTopic, isDone, minutes, nextSpeed, parseFolderListing, resumeAt, titleFrom,
} from '../lib/podcasts.ts';

const ID = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';

test('Drive ids come out of every kind of link', () => {
  assert.equal(driveIdFrom(`https://drive.google.com/drive/u/2/folders/${ID}`), ID);
  assert.equal(driveIdFrom(`https://drive.google.com/file/d/${ID}/view?usp=sharing`), ID);
  assert.equal(driveIdFrom(`https://drive.google.com/open?id=${ID}`), ID);
  assert.equal(driveIdFrom(`  ${ID}  `), ID);
  assert.equal(driveIdFrom('https://example.com/nothing'), null);
  assert.equal(driveIdFrom(''), null);
});

test('a folder listing gives files, not sub-folders, with clean titles', () => {
  const entry = (id, href, title) => `<div class="flip-entry" id="entry-${id}" tabindex="0" role="link"><div class="flip-entry-info"><a href="${href}" target="_blank"><div class="flip-entry-visual"></div><div class="flip-entry-title">${title}</div></a></div></div>`;
  const html = `<html><div class="flip-entries">${[
    entry('1aaaaaaaaaaaaaaaaaaaaaaaaaa', 'https://drive.google.com/file/d/1aaaaaaaaaaaaaaaaaaaaaaaaaa/view?usp=drive_web', 'Part 1 of 7 Basics, types &amp; topologies.mp3'),
    entry('1bbbbbbbbbbbbbbbbbbbbbbbbbb', 'https://drive.google.com/drive/folders/1bbbbbbbbbbbbbbbbbbbbbbbbbb', 'Old drafts'),
    entry('1ccccccccccccccccccccccccccc', 'https://drive.google.com/file/d/1ccccccccccccccccccccccccccc/view', 'How Internet Protocols Route Your Data'),
    entry('1aaaaaaaaaaaaaaaaaaaaaaaaaa', 'https://drive.google.com/file/d/1aaaaaaaaaaaaaaaaaaaaaaaaaa/view', 'twice'),
  ].join('')}</div></html>`;
  const files = parseFolderListing(html);
  assert.deepEqual(files.map((f) => f.id), ['1aaaaaaaaaaaaaaaaaaaaaaaaaa', '1ccccccccccccccccccccccccccc']);
  assert.equal(files[0].title, 'Part 1 of 7 Basics, types & topologies.mp3');
  assert.equal(titleFrom(files[0].title), 'Part 1 of 7 Basics, types & topologies');
  assert.equal(titleFrom('my_episode__two.M4A'), 'my episode two');
  assert.equal(titleFrom('   '), 'Untitled episode');
  assert.deepEqual(parseFolderListing('<html>Sign in</html>'), []);
});

test('only real audio is accepted, whatever the file is called', () => {
  const b = (...x) => new Uint8Array([...x, ...new Array(16).fill(0)]);
  const s = (str) => [...str].map((c) => c.charCodeAt(0));
  assert.equal(audioType(b(...s('ID3'), 4, 0)), 'audio/mpeg');
  assert.equal(audioType(b(0xff, 0xfb, 0x90)), 'audio/mpeg');
  assert.equal(audioType(b(0xff, 0xf1, 0x50)), 'audio/aac');
  assert.equal(audioType(b(0, 0, 0, 0x20, ...s('ftypM4A '))), 'audio/mp4');
  assert.equal(audioType(b(...s('OggS'))), 'audio/ogg');
  assert.equal(audioType(b(...s('RIFF'), 0, 0, 0, 0, ...s('WAVE'))), 'audio/wav');
  assert.equal(audioType(b(0x1a, 0x45, 0xdf, 0xa3)), 'audio/webm');
  assert.equal(audioType(b(...s('<!DOCTYPE html>'))), null, 'a Drive sign-in page is not audio');
  assert.equal(audioType(b(...s('%PDF-1.7'))), null);
  assert.equal(audioType(new Uint8Array(4)), null);
  assert.equal(extFor('audio/mpeg'), 'mp3');
  assert.equal(extFor('audio/mp4'), 'm4a');
});

test('the topic guess picks the closest notes, or none', () => {
  const topics = ['OSI and TCP/IP', 'Network devices', 'Internet services', 'Ports and connectors', 'Data representation and logic gates', 'Cyber security', 'Word']
    .map((name, i) => ({ id: String(i), name }));
  const g = (title) => guessTopic(title, topics)?.name ?? null;
  assert.equal(g('Audio Lesson Part 4 of 7 OSI, TCP-IP and ports'), 'OSI and TCP/IP');
  assert.equal(g('Audio Lesson Part 5 of 7 Internet, DNS and routing'), 'Internet services');
  assert.equal(g('How Internet Protocols Route Your Data'), 'Internet services');
  assert.equal(g('Audio Lesson Part 7 of 7 Revision and quiz'), null, 'nothing shared: the admin picks');
  assert.equal(g('A word about the audio lesson'), 'Word');
  assert.equal(guessTopic('anything', []), null);
});

test('times, speeds and listening rules', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(65.9), '1:05');
  assert.equal(clock(3725), '1:02:05');
  assert.equal(clock(NaN), '0:00');
  assert.equal(minutes(null), '');
  assert.equal(minutes(20), '1 min');
  assert.equal(minutes(754), '13 min');
  assert.equal(nextSpeed(1), 1.25);
  assert.equal(nextSpeed(SPEEDS[SPEEDS.length - 1]), SPEEDS[0], 'goes round');
  assert.equal(nextSpeed(3), SPEEDS[0], 'an unknown speed starts over');
  // Listened: at most 30 s or 5% left, whichever is less.
  assert.equal(isDone(870, 900), true);
  assert.equal(isDone(860, 900), false);
  assert.equal(isDone(56, 60), false, 'a short clip needs 5%');
  assert.equal(isDone(57, 60), true);
  assert.equal(isDone(10, 0), false, 'unknown length');
  // Where to pick up: a few seconds back, or the start when finished or barely begun.
  assert.equal(resumeAt(300, 900, false), 297);
  assert.equal(resumeAt(5, 900, false), 0);
  assert.equal(resumeAt(300, 900, true), 0);
  assert.equal(resumeAt(898, 900, false), 0);
  assert.equal(resumeAt(300, null, false), 297);
  const parts = ['Part 10 of 12', 'Part 2 of 12', 'part 1 of 12'].map((title) => ({ title })).sort(byTitle).map((p) => p.title);
  assert.deepEqual(parts, ['part 1 of 12', 'Part 2 of 12', 'Part 10 of 12']);
});

let t, admin, student, other, topic;
before(async () => {
  t = await createDb();
  admin = await t.user('pod-admin', { admin: true });
  student = await t.user('pod-student');
  other = await t.user('pod-other');
  [{ id: topic }] = await t.owner(`select id from topics order by sort_order limit 1`);
});

test('students see only published episodes that have audio, and cannot change them', async () => {
  const [draft] = await t.as(admin, `insert into podcasts (drive_id, title, topic_id, storage_path) values ('d-draft-000000000000000', 'Draft', $1, 'x/a.mp3') returning id`, [topic]);
  const [bare] = await t.as(admin, `insert into podcasts (drive_id, title, topic_id, status) values ('d-bare-0000000000000000', 'No audio yet', $1, 'published') returning id`, [topic]);
  const [live] = await t.as(admin, `insert into podcasts (drive_id, title, topic_id, storage_path, status) values ('d-live-0000000000000000', 'Live', $1, 'x/b.mp3', 'published') returning id`, [topic]);
  assert.deepEqual((await t.as(student, `select title from podcasts`)).map((r) => r.title), ['Live']);
  assert.equal((await t.as(admin, `select * from podcasts`)).length, 3);

  await assert.rejects(t.as(student, `insert into podcasts (drive_id, title) values ('d-sneak-000000000000000', 'x')`));
  await t.as(student, `update podcasts set title = 'Hacked' where id = $1`, [live.id]);
  await t.as(student, `delete from podcasts where id = $1`, [live.id]);
  assert.equal((await t.owner(`select title from podcasts where id = $1`, [live.id]))[0].title, 'Live', 'a student changes nothing');
  await assert.rejects(t.as(admin, `insert into podcasts (drive_id, title, status) values ('d-bad-00000000000000000', 'x', 'live')`), /check/);
  await assert.rejects(t.as(admin, `insert into podcasts (drive_id, title) values ('d-live-0000000000000000', 'again')`), /unique|duplicate/, 'one row per Drive file');

  // Listening progress: own rows only, and only for episodes students can see.
  await t.as(student, `insert into podcast_progress (podcast_id, position_s) values ($1, 120)`, [live.id]);
  await t.as(student, `insert into podcast_progress (podcast_id, position_s, done) values ($1, 900, true) on conflict (user_id, podcast_id) do update set position_s = excluded.position_s, done = excluded.done`, [live.id]);
  const mine = await t.as(student, `select user_id, position_s, done from podcast_progress`);
  assert.deepEqual(mine, [{ user_id: student.id, position_s: 900, done: true }]);
  assert.equal((await t.as(other, `select * from podcast_progress`)).length, 0, 'nobody else sees it');
  await assert.rejects(t.as(other, `insert into podcast_progress (user_id, podcast_id, position_s) values ($1, $2, 5)`, [student.id, live.id]), /row-level security/);
  await assert.rejects(t.as(student, `insert into podcast_progress (podcast_id) values ($1)`, [draft.id]), /row-level security/, 'not for a draft');
  await assert.rejects(t.as(student, `insert into podcast_progress (podcast_id) values ($1)`, [bare.id]), /row-level security/, 'not before the audio is copied');
  await t.as(other, `insert into podcast_progress (podcast_id, position_s) values ($1, 30)`, [live.id]);

  // The admin sees counts, never names; students see nothing.
  assert.deepEqual(await t.as(admin, `select podcast_id, listeners, finished from podcast_listeners()`), [{ podcast_id: live.id, listeners: 2, finished: 1 }]);
  assert.deepEqual(await t.as(student, `select * from podcast_listeners()`), []);

  // Deleting an episode takes its progress with it; deleting its topic keeps the episode.
  await t.as(admin, `delete from podcasts where id = $1`, [live.id]);
  assert.equal((await t.owner(`select count(*)::int n from podcast_progress`))[0].n, 0);
  const [{ id: t2 }] = await t.owner(`insert into topics (subject_id, slug, name_en, sort_order) select subject_id, 'pod-tmp', 'Tmp', 999 from topics limit 1 returning id`);
  await t.owner(`update podcasts set topic_id = $1 where id = $2`, [t2, draft.id]);
  await t.owner(`delete from topics where id = $1`, [t2]);
  assert.equal((await t.owner(`select topic_id from podcasts where id = $1`, [draft.id]))[0].topic_id, null);
});

test('with Supabase Storage present, the bucket is public to read and admin-only to write; the migration runs twice', async () => {
  await t.db.exec(`
    create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;`);
  const sql = readFileSync(new URL('../supabase/migrations/0066_podcasts.sql', import.meta.url), 'utf8');
  await t.db.exec(sql);
  await t.db.exec(sql);
  const [b] = await t.owner(`select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'podcasts'`);
  assert.equal(b.public, true);
  assert.equal(Number(b.file_size_limit), 50 * 1024 * 1024);
  assert.ok(b.allowed_mime_types.includes('audio/mpeg'));
  const pols = (await t.owner(`select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' order by policyname`)).map((p) => `${p.policyname}:${p.cmd}`);
  assert.deepEqual(pols, ['podcasts_admin_delete:DELETE', 'podcasts_admin_insert:INSERT', 'podcasts_admin_select:SELECT', 'podcasts_admin_update:UPDATE']);
  assert.equal((await t.owner(`select count(*)::int n from schema_updates where name = '0066_podcasts'`))[0].n, 1);
});
