
// Minimal Groq chat client. Server only: the key is read from the environment and never leaves the server.
export class GroqUnavailable extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
  }
}

export const COACH_MODEL = process.env.GROQ_MODEL_COACH || 'llama-3.3-70b-versatile';
export const FAST_MODEL = process.env.GROQ_MODEL_FAST || 'llama-3.1-8b-instant';

export const groqConfigured = () => !!process.env.GROQ_API_KEY;

export type GroqOpts = { timeoutMs?: number; temperature?: number };

export async function groqJson(model: string, system: string, user: string, maxTokens = 600, opts: GroqOpts = {}): Promise<unknown> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new GroqUnavailable('GROQ_API_KEY is not set');

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? 12000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: opts.temperature ?? 0.3,
        max_tokens: maxTokens,
        ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: ctl.signal,
      cache: 'no-store',
    });
    if (!res.ok) {
      // Groq's error text names the problem (bad model, bad key, rate limit). It never contains our key.
      const body = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160);
      throw new GroqUnavailable(`http ${res.status}: ${body}`, res.status);
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new GroqUnavailable('empty reply');
    try {
      return JSON.parse(text);
    } catch {
      throw new GroqUnavailable('reply was not valid JSON (cut off?)');
    }
  } catch (e) {
    if (e instanceof GroqUnavailable) throw e;
    throw new GroqUnavailable(e instanceof Error ? e.message : 'request failed');
  } finally {
    clearTimeout(timer);
  }
}

const uniq = (a: string[]) => [...new Set(a)];
export const COACH_CHAIN = uniq([COACH_MODEL, 'llama-3.3-70b-versatile', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant']);
export const FAST_CHAIN = uniq([FAST_MODEL, 'llama-3.1-8b-instant', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile']);

// Tries each model in turn when Groq says the model is not available to this account (404/403).
// Any other failure (bad key, rate limit, timeout) stops at once.
export async function groqJsonAny(models: string[], system: string, user: string, maxTokens = 600, opts: GroqOpts = {}): Promise<unknown> {
  let last: unknown = new GroqUnavailable('no model');
  for (const m of models) {
    try {
      // Reasoning models spend part of the budget thinking, so give them more room.
      return await groqJson(m, system, user, m.startsWith('openai/gpt-oss') ? maxTokens + 1000 : maxTokens, opts);
    } catch (e) {
      last = e;
      if (e instanceof GroqUnavailable && (e.status === 404 || e.status === 403 || e.status === 400)) continue;
      throw e;
    }
  }
  throw last;
}
