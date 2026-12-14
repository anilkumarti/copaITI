import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { groqConfigured } from '@/lib/groq';
import { searchExamNotices } from '@/lib/notices';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

async function list(supabase: ReturnType<typeof createClient>) {
  const { data } = await supabase
    .from('exam_notices')
    .select('id, title, summary, url, source, news_date, found_at, is_read')
    .order('news_date', { ascending: false, nullsFirst: false })
    .order('found_at', { ascending: false })
    .limit(20);
  return data ?? [];
}

// GET: the saved notices (fast). POST: look for new ones when this student is due a search, then return the list.
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ items: [] }, { status: 401 });
  return NextResponse.json({ items: await list(supabase) });
}

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ items: [], searched: false }, { status: 401 });
  const force = new URL(req.url).searchParams.get('force') === '1';
  let searched = false;
  let note = '';
  // Guests never trigger a search (anyone can create guests), and real accounts share a site-wide daily cap.
  if (groqConfigured() && !user.is_anonymous) {
    const { data: due } = await supabase.rpc('notices_begin', { p_hours: force ? 1 : 3 });
    const { data: capOk } = due ? await supabase.rpc('ai_take_call', { p_kind: 'notices', p_user_cap: 8, p_global_cap: 150 }) : { data: false };
    if (due && capOk) {
      searched = true;
      try {
        const today = new Date().toISOString().slice(0, 10);
        const items = await searchExamNotices(today);
        await supabase.rpc('notices_save', { p_items: items, p_status: `ok ${items.length}` });
      } catch (e) {
        note = e instanceof Error ? e.message.slice(0, 100) : 'failed';
        await supabase.rpc('notices_save', { p_items: [], p_status: `error ${note}` });
      }
    }
  }
  return NextResponse.json({ items: await list(supabase), searched, note });
}

export async function PUT() {
  const supabase = createClient();
  await supabase.rpc('notices_mark_read');
  return NextResponse.json({ ok: true });
}
