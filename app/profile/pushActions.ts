'use server';

import { flushPush, anonClient } from '@/lib/pushSend';
import { createClient } from '@/lib/supabase/server';
import { pushConfigured } from '@/lib/webPush';

export type PushPrefs = { challenges: boolean; streak: boolean };
type Sub = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };

const okEndpoint = (e: unknown): e is string => typeof e === 'string' && e.startsWith('https://') && e.length <= 1000;

export async function pushStatus(endpoint: string): Promise<PushPrefs | null> {
  if (!okEndpoint(endpoint)) return null;
  const { data } = await createClient().rpc('push_status', { p_endpoint: endpoint });
  return (data as PushPrefs | null) ?? null;
}

export async function savePush(sub: Sub, prefs: PushPrefs): Promise<{ ok: boolean; error?: string }> {
  if (!pushConfigured()) return { ok: false, error: 'Phone notifications are not switched on for this site yet.' };
  if (!okEndpoint(sub.endpoint) || !sub.keys?.p256dh || !sub.keys.auth) return { ok: false, error: 'This browser gave an incomplete subscription. Try again.' };
  const { error } = await createClient().rpc('push_save', {
    p_endpoint: sub.endpoint, p_p256dh: sub.keys.p256dh, p_auth: sub.keys.auth, p_challenges: !!prefs.challenges, p_streak: !!prefs.streak,
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function removePush(endpoint: string): Promise<void> {
  if (okEndpoint(endpoint)) await createClient().rpc('push_remove', { p_endpoint: endpoint });
}

export async function testPush(): Promise<{ ok: boolean; error?: string }> {
  const supabase = createClient();
  const { data: user } = await supabase.auth.getUser();
  const { data, error } = await supabase.rpc('push_test');
  if (error || !data || !user.user) return { ok: false, error: error?.message ?? 'Turn notifications on first.' };
  const r = await flushPush(anonClient(), user.user.id);
  return r.sent > 0 ? { ok: true } : { ok: false, error: 'The notification could not be delivered. Turn notifications off and on again.' };
}
