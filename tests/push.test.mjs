import assert from 'node:assert/strict';
import { createDecipheriv, createECDH, createHash, createHmac, createPublicKey, randomBytes, verify } from 'node:crypto';
import { before, test } from 'node:test';
import { encryptPayload, vapidAuth } from '../lib/webPush.ts';
import { createDb } from './db.mjs';

const hmac = (k, d) => createHmac('sha256', k).update(d).digest();

// Decrypts the way a browser does (RFC 8291), to prove only the subscribed browser can read the message.
function browserDecrypt(body, ua, auth) {
  const salt = body.subarray(0, 16);
  const idlen = body[20];
  const asPublic = body.subarray(21, 21 + idlen);
  const secret = ua.computeSecret(asPublic);
  const ikm = hmac(hmac(auth, secret), Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), asPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16);
  const nonce = hmac(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
  const data = body.subarray(21 + idlen);
  const d = createDecipheriv('aes-128-gcm', cek, nonce);
  d.setAuthTag(data.subarray(-16));
  const plain = Buffer.concat([d.update(data.subarray(0, -16)), d.final()]);
  assert.equal(plain.at(-1), 2, 'last-record delimiter');
  return plain.subarray(0, -1).toString();
}

test('a notification is encrypted so only the subscribed browser can read it', () => {
  const ua = createECDH('prime256v1'); ua.generateKeys();
  const auth = randomBytes(16);
  const sub = { p256dh: ua.getPublicKey().toString('base64url'), auth: auth.toString('base64url') };
  const msg = JSON.stringify({ title: 'Ana challenged you', body: 'Beat 67/100', url: '/challenges/x', tag: 'ch-x' });
  const body = encryptPayload(sub, Buffer.from(msg));
  assert.equal(body.readUInt32BE(16), 4096);
  assert.equal(browserDecrypt(body, ua, auth), msg);
  const other = createECDH('prime256v1'); other.generateKeys();
  assert.throws(() => browserDecrypt(body, other, auth), 'another browser cannot read it');
});

test('the VAPID token is signed by our key and names the push service', () => {
  const k = createECDH('prime256v1'); k.generateKeys();
  const pub = k.getPublicKey().toString('base64url');
  const header = vapidAuth('https://fcm.googleapis.com/fcm/send/abc', pub, k.getPrivateKey().toString('base64url'), Date.UTC(2026, 0, 1));
  const [, t, kk] = header.match(/^vapid t=([^,]+), k=(.+)$/);
  assert.equal(kk, pub);
  const [h, p, s] = t.split('.');
  const claims = JSON.parse(Buffer.from(p, 'base64url').toString());
  assert.equal(claims.aud, 'https://fcm.googleapis.com');
  assert.equal(claims.exp, Date.UTC(2026, 0, 1) / 1000 + 12 * 3600);
  const raw = k.getPublicKey();
  const key = createPublicKey({ key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') }, format: 'jwk' });
  assert.ok(verify('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(s, 'base64url')));
});

let t, ana, ben, cal, guest, paper;
const KEY = 'push-test-key';
const one = async (u, q, p = []) => Object.values((await t.as(u, q, p))[0] ?? {})[0];
const device = (u, n, prefs = [true, true]) => t.as(u, `select push_save($1, $2, $3, $4, $5)`,
  [`https://push.example.test/${n}`, 'B'.repeat(87), 'a'.repeat(22), ...prefs]);
const take = async (u = ana) => one(u, `select push_take($1)`, [KEY]);

before(async () => {
  t = await createDb();
  ana = await t.user('ana'); ben = await t.user('ben'); cal = await t.user('cal'); guest = await t.user('g', { guest: true });
  const qs = await t.questions('networking', 12);
  await t.link();
  [{ id: paper }] = await t.owner(`insert into papers (title, status, track, subject_id, topic_id)
    select 'Networking set', 'published', 'trade', subject_id, topic_id from questions where id = $1 returning id`, [qs[0].id]);
  await t.owner(`update questions set paper_id = $1 where id = any($2::uuid[])`, [paper, qs.map((q) => q.id)]);
  await t.owner(`insert into app_config (key, value) values ('server_key', $1) on conflict (key) do update set value = excluded.value`,
    [createHash('sha256').update(KEY).digest('hex')]);
  await one(ben, `select set_username('ben_01')`);
});

test('students manage only their own devices; guests cannot sign up', async () => {
  await device(ben, 'ben-phone');
  assert.deepEqual(await one(ben, `select push_status('https://push.example.test/ben-phone')`), { challenges: true, streak: true });
  assert.equal(await one(ana, `select push_status('https://push.example.test/ben-phone')`), null, 'not someone else\'s');
  await assert.rejects(t.as(ana, `select * from push_subscriptions`), /permission/);
  await assert.rejects(device(guest, 'g'), /free account/);
  await assert.rejects(t.as(ben, `select push_save('http://insecure.test/x', $1, $2, true, true)`, ['B'.repeat(87), 'a'.repeat(22)]));
  await t.as(ana, `select push_remove('https://push.example.test/ben-phone')`);
  assert.ok(await one(ben, `select push_status('https://push.example.test/ben-phone')`), 'ana cannot remove ben\'s device');
});

test('a challenge sends "challenged you" to the opponent, then accepted and result messages', async () => {
  await take(); // clear
  const c = await one(ana, `select create_challenge('paper', 'ben_01', $1, 0, null, false)`, [paper]);
  await assert.rejects(t.as(ana, `select push_take('wrong-key')`), /not allowed/);
  let sent = await take();
  assert.equal(sent.length, 1);
  assert.match(sent[0].title, /challenged you$/);
  assert.equal(sent[0].endpoint, 'https://push.example.test/ben-phone');
  assert.equal(sent[0].url, `/challenges/${c}`);
  assert.deepEqual(await take(), [], 'each message is sent once');

  await device(ana, 'ana-laptop');
  await t.as(ben, `select respond_challenge($1, true)`, [c]);
  sent = await take();
  assert.equal(sent.length, 1);
  assert.match(sent[0].title, /accepted your challenge/);
  assert.equal(sent[0].endpoint, 'https://push.example.test/ana-laptop');

  await t.owner(`update challenges set status = 'completed', winner_id = $2, decided_by = 'score' where id = $1`, [c, ben.id]);
  sent = await take();
  assert.equal(sent.length, 2);
  const byEnd = Object.fromEntries(sent.map((m) => [m.endpoint.split('/').pop(), m.body]));
  assert.match(byEnd['ben-phone'], /^You won against/);
  assert.match(byEnd['ana-laptop'], /^You lost against/);
});

test('turning challenge alerts off stops them; students without devices get nothing queued', async () => {
  await device(ben, 'ben-phone', [false, true]);
  await one(ana, `select create_challenge('paper', 'ben_01', $1, 0, null, false)`, [paper]);
  assert.deepEqual(await take(), []);
  assert.equal(Number(await one(ana, `select count(*) from push_queue where user_id = $1 and sent_at is null`, [cal.id]).catch(() => 0)), 0);
  assert.equal(Number((await t.owner(`select count(*) n from push_queue where user_id = $1`, [cal.id]))[0].n), 0);
});

test('the evening reminder goes once to students about to lose a streak', async () => {
  const today = `(now() at time zone 'Asia/Kolkata')::date`;
  await t.owner(`insert into user_streaks (user_id, current_streak, best_streak, last_day) values
    ($1, 5, 5, ${today} - 1), ($2, 4, 4, ${today}), ($3, 9, 9, ${today} - 1)
    on conflict (user_id) do update set current_streak = excluded.current_streak, last_day = excluded.last_day`, [ben.id, ana.id, cal.id]);
  await assert.rejects(t.as(ana, `select push_queue_streaks('nope')`), /not allowed/);
  assert.equal(await one(ana, `select push_queue_streaks($1)`, [KEY]), 1, 'ben only: ana studied today, cal has no device');
  assert.equal(await one(ana, `select push_queue_streaks($1)`, [KEY]), 0, 'not twice a day');
  const sent = await take();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].title, 'Your 5-day streak ends at midnight');
  assert.match(sent[0].body, /challenge is also waiting/);
});

test('a test message reaches only the student\'s own devices, and dead devices are forgotten', async () => {
  assert.equal(await one(cal, `select push_test()`), false, 'no device yet');
  assert.equal(await one(ben, `select push_test()`), true);
  const sent = await take();
  assert.deepEqual(sent.map((m) => m.tag), ['test']);
  await t.as(ana, `select push_forget($1, array['https://push.example.test/ben-phone'])`, [KEY]);
  assert.equal(await one(ben, `select push_status('https://push.example.test/ben-phone')`), null);
});
