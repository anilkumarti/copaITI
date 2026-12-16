import { createHash, createHmac, randomBytes } from 'node:crypto';

// Set RATE_LIMIT_SECRET to a long random value on the host. Without it the AI key stands in.
const secret = () => process.env.RATE_LIMIT_SECRET || process.env.GROQ_API_KEY || '';

// A value only this server can produce. The database keeps its SHA-256 and checks it before saving text every student
// will read (see 0033_speed_safety.sql). Null when no secret is set: sharing is then simply off.
export const serverKey = () => (secret() ? createHmac('sha256', secret()).update('copa-shared-text-v1').digest('hex') : null);

export const serverKeyFingerprint = () => {
  const key = serverKey();
  return key ? createHash('sha256').update(key).digest('hex') : null;
};

// Hashing addresses never falls back to a value written in the code, which is public. With nothing set,
// each running copy of the server makes up its own, so limits still work but are counted per copy.
const perProcess = randomBytes(32).toString('hex');
export const hashAddress = (address: string) => createHmac('sha256', secret() || perProcess).update(address).digest('hex').slice(0, 32);
