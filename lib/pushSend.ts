import { createClient as createAnon, type SupabaseClient } from '@supabase/supabase-js';
import { after } from 'next/server';
import { VAPID_PUBLIC_KEY } from './pushKey';
import { serverKey } from './serverKey';
import { pushConfigured, sendPush, type PushMessage, type PushTarget } from './webPush';

type Row = PushMessage & PushTarget;

// Sends queued notifications (all of them, or one student's) and forgets devices that have unsubscribed.
// Quietly does nothing when push is not set up on the host.
export async function flushPush(supabase: SupabaseClient, userId?: string | null): Promise<{ sent: number; gone: number; failed: number }> {
  const out = { sent: 0, gone: 0, failed: 0 };
  const key = serverKey();
  if (!pushConfigured() || !key) return out;
  const { data, error } = await supabase.rpc('push_take', { p_key: key, p_user: userId ?? null });
  if (error || !Array.isArray(data)) return out;
  const rows = data as Row[];
  const gone: string[] = [];
  for (let i = 0; i < rows.length; i += 20) {
    const results = await Promise.all(rows.slice(i, i + 20).map(async (r) => [r.endpoint, await sendPush(r, { title: r.title, body: r.body, url: r.url, tag: r.tag }, VAPID_PUBLIC_KEY)] as const));
    for (const [endpoint, r] of results) {
      if (r === 'ok') out.sent++;
      else if (r === 'gone') { out.gone++; gone.push(endpoint); }
      else out.failed++;
    }
  }
  if (gone.length) await supabase.rpc('push_forget', { p_key: key, p_endpoints: gone });
  return out;
}

// A client with no login: the push functions check the server key instead.
export const anonClient = () => createAnon(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });

// After a challenge changes, send what it queued once the page has been returned, so the student never waits for it.
export function pushSoon() {
  if (!pushConfigured()) return;
  after(async () => { await flushPush(anonClient()); });
}
