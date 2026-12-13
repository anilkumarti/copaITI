import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

// Exchanges the magic-link code for a session, then sends the user onward.
// The admin login page leaves a short-lived "login_intent=admin" cookie so the link lands in /admin.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const origin = request.nextUrl.origin;
  const jar = cookies();
  const intent = jar.get('login_intent')?.value;
  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      jar.delete('login_intent');
      return NextResponse.redirect(`${origin}${intent === 'admin' ? '/admin' : '/dashboard'}`);
    }
  }
  const back = intent === 'admin' ? '/admin/login' : '/login';
  return NextResponse.redirect(`${origin}${back}?error=Sign-in+link+was+invalid+or+expired`);
}
