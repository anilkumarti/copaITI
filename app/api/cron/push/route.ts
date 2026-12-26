import { NextResponse, type NextRequest } from 'next/server';
import { anonClient, flushPush } from '@/lib/pushSend';
import { serverKey } from '@/lib/serverKey';
import { pushConfigured } from '@/lib/webPush';

export const dynamic = 'force-dynamic';

// Runs once a day in the evening (vercel.json): queues streak and quick set reminders, then sends everything still waiting.
// Vercel sends "Authorization: Bearer <CRON_SECRET>"; anything else is refused.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim(); // a pasted value may end with a line break
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ error: 'not allowed' }, { status: 401 });
  if (!pushConfigured() || !serverKey()) return NextResponse.json({ error: 'push is not set up' }, { status: 503 });
  const supabase = anonClient();
  const { data: queued, error } = await supabase.rpc('push_queue_streaks', { p_key: serverKey() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // Quick set reminders come after streak ones, so nobody gets both on the same evening.
  const { data: quick, error: quickError } = await supabase.rpc('push_queue_quicksets', { p_key: serverKey() });
  const result = await flushPush(supabase);
  return NextResponse.json({ queued, quick: quickError ? quickError.message : quick, ...result });
}
