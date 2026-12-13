import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Exchanges the emailed code (sign-up confirmation or password reset) for a session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const origin = request.nextUrl.origin;
  const next = request.nextUrl.searchParams.get('next') ?? '/dashboard';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  // A dead reset link should lead straight to asking for a new one.
  if (safeNext.startsWith('/reset-password')) return NextResponse.redirect(`${origin}/forgot-password?error=That+reset+link+has+expired+or+was+already+used.+Request+a+new+one.`);
  return NextResponse.redirect(`${origin}/login?error=That+link+was+invalid+or+expired`);
}
