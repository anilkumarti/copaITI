// Finds fresh news about the exam with Groq's built-in web search (compound models). Server only.
import { GroqUnavailable } from './groq';

export type NoticeItem = { title: string; summary: string; url: string; source: string; date: string | null };

const MODELS = ['groq/compound-mini', 'groq/compound'];

const SYSTEM = `You find genuine, recent news and official notices about the MP ESB (Madhya Pradesh Employee Selection Board) "ITI Training Officer" recruitment exam for the COPA trade (Computer Operator and Programming Assistant).
Search the web. Prefer the official site esb.mp.gov.in, then well-known news and exam portals.
Cover: exam dates, admit cards, results, answer keys, vacancies, syllabus or pattern changes, application dates, corrections, official circulars.
Rules:
- Only report items you actually found while searching. Never guess or invent a notice, date or link.
- Every item needs the exact page URL where you found it (https only).
- Skip items older than 12 months unless they are the latest on that topic.
- If nothing relevant is found, return an empty list.
Reply with ONLY this JSON and nothing else:
{"items":[{"title":"short headline","summary":"one or two plain sentences, max 220 characters","url":"https://...","source":"site name","date":"YYYY-MM-DD or null"}]}
At most 6 items, newest first.`;

function urlsIn(x: unknown, out: Set<string>) {
  if (typeof x === 'string') {
    for (const m of x.matchAll(/https:\/\/[^\s"'<>)\]]+/g)) out.add(m[0].replace(/[.,;]+$/, ''));
  } else if (Array.isArray(x)) x.forEach((v) => urlsIn(v, out));
  else if (x && typeof x === 'object') Object.values(x as object).forEach((v) => urlsIn(v, out));
}
const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

export async function searchExamNotices(today: string): Promise<NoticeItem[]> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new GroqUnavailable('GROQ_API_KEY is not set');
  let last: unknown = new GroqUnavailable('no model');
  for (const model of MODELS) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 40000);
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 1500,
          messages: [
            { role: 'system', content: SYSTEM },
            { role: 'user', content: `Today is ${today}. Find the latest news and notices for the MP ITI Training Officer (COPA) exam.` },
          ],
        }),
        signal: ctl.signal,
        cache: 'no-store',
      });
      if (!res.ok) {
        const body = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 140);
        const err = new GroqUnavailable(`http ${res.status}: ${body}`, res.status);
        if ([400, 403, 404].includes(res.status)) {
          last = err;
          continue;
        }
        throw err;
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string; executed_tools?: unknown } }[] };
      const msg = data.choices?.[0]?.message;
      const text = msg?.content ?? '';
      // Only trust links that really appeared in the search results Groq fetched.
      const seen = new Set<string>();
      urlsIn(msg?.executed_tools, seen);
      const seenHosts = new Set([...seen].map(host));
      const json = text.match(/\{[\s\S]*\}/)?.[0];
      if (!json) return [];
      const parsed = JSON.parse(json) as { items?: Partial<NoticeItem>[] };
      const out: NoticeItem[] = [];
      for (const it of parsed.items ?? []) {
        const url = String(it.url ?? '').trim();
        const title = String(it.title ?? '').trim();
        if (!/^https:\/\//i.test(url) || title.length < 5) continue;
        if (!(seen.has(url) || seenHosts.has(host(url)))) continue;
        const d = typeof it.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.date) ? it.date : null;
        out.push({ title: title.slice(0, 200), summary: String(it.summary ?? '').slice(0, 400), url: url.slice(0, 500), source: String(it.source ?? host(url)).slice(0, 80), date: d });
      }
      return out.slice(0, 6);
    } catch (e) {
      last = e instanceof GroqUnavailable ? e : new GroqUnavailable(e instanceof Error ? e.message : 'request failed');
      if (e instanceof GroqUnavailable && ![400, 403, 404].includes(e.status ?? 0)) throw e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw last;
}
