import { createCipheriv, createECDH, createHmac, createPrivateKey, randomBytes, sign } from 'node:crypto';

// Web Push without a library: VAPID sign-in (RFC 8292) and payload encryption (RFC 8291, aes128gcm).
// The public key is in lib/pushKey.ts; the matching private key is VAPID_PRIVATE_KEY on the host.
const SUBJECT = 'https://copaitiexam.vercel.app';

export type PushTarget = { endpoint: string; p256dh: string; auth: string };
export type PushMessage = { title: string; body: string; url: string; tag: string };

const b64u = (b: Buffer) => b.toString('base64url');
const unb64u = (s: string) => Buffer.from(s, 'base64url');
const hmac = (key: Buffer, data: Buffer) => createHmac('sha256', key).update(data).digest();

const privateKey = () => (process.env.VAPID_PRIVATE_KEY ?? '').trim(); // a pasted value may end with a line break
export const pushConfigured = () => !!privateKey();

// The signed token that tells the push service this server owns the key the browser subscribed with.
export function vapidAuth(endpoint: string, publicKey: string, privateKeyValue = privateKey(), now = Date.now()) {
  const pub = unb64u(publicKey);
  const key = createPrivateKey({
    key: { kty: 'EC', crv: 'P-256', d: privateKeyValue, x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) },
    format: 'jwk',
  });
  const head = b64u(Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const body = b64u(Buffer.from(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: SUBJECT })));
  const sig = sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' });
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${publicKey}`;
}

// Encrypts the message for one browser, so only that browser can read it.
export function encryptPayload(target: Pick<PushTarget, 'p256dh' | 'auth'>, plain: Buffer, salt = randomBytes(16)) {
  const ecdh = createECDH('prime256v1');
  const asPublic = ecdh.generateKeys();
  const uaPublic = unb64u(target.p256dh);
  const secret = ecdh.computeSecret(uaPublic);
  const prkKey = hmac(unb64u(target.auth), secret);
  const ikm = hmac(prkKey, Buffer.concat([Buffer.from('WebPush: info\0'), uaPublic, asPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.from('Content-Encoding: aes128gcm\0\x01')).subarray(0, 16);
  const nonce = hmac(prk, Buffer.from('Content-Encoding: nonce\0\x01')).subarray(0, 12);
  const cipher = createCipheriv('aes-128-gcm', cek, nonce);
  const sealed = Buffer.concat([cipher.update(Buffer.concat([plain, Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const rs = Buffer.alloc(4);
  rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPublic.length]), asPublic, sealed]);
}

// Sends one message. Returns 'gone' when the browser has unsubscribed, so the device can be forgotten.
export async function sendPush(target: PushTarget, msg: PushMessage, publicKey: string): Promise<'ok' | 'gone' | 'failed'> {
  try {
    const url = new URL(target.endpoint);
    if (url.protocol !== 'https:') return 'gone';
    const res = await fetch(target.endpoint, {
      method: 'POST',
      headers: {
        Authorization: vapidAuth(target.endpoint, publicKey),
        'Content-Encoding': 'aes128gcm',
        'Content-Type': 'application/octet-stream',
        TTL: String(24 * 3600),
        Urgency: 'normal',
        Topic: msg.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
      },
      body: new Uint8Array(encryptPayload(target, Buffer.from(JSON.stringify(msg)))),
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 404 || res.status === 410) return 'gone';
    return res.ok ? 'ok' : 'failed';
  } catch {
    return 'failed';
  }
}
