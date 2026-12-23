import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Pages anyone can open without an account. '/' is the public home page.
const PUBLIC_PAGES = ['/', '/sample-paper', '/robots.txt', '/sitemap.xml', '/offline.html', '/sw.js', '/manifest.webmanifest'];
const PUBLIC_PREFIXES = ['/login', '/signup', '/forgot-password', '/admin/login', '/auth/', '/icons/', '/api/share', '/api/cron/'];

// Refreshes the Supabase session on each request and keeps signed-out users on /login.
// getClaims() checks the token's signature here instead of asking the sign-in server on every request.
// It only decides where to send people: every query is checked again by the database.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const user = data?.claims ?? null;

  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PAGES.includes(path) || PUBLIC_PREFIXES.some((p) => path.startsWith(p));
  const go = (to: string) => {
    const url = request.nextUrl.clone();
    url.pathname = to;
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c)); // keep a session refreshed just now
    return redirect;
  };

  if (!user && !isPublic) return go(path.startsWith('/admin') ? '/admin/login' : '/login');
  if (user && path === '/') return go('/dashboard');
  if (user && path.startsWith('/admin/login')) return go('/admin');
  if (user && !user.is_anonymous && (path.startsWith('/login') || path.startsWith('/signup'))) return go('/dashboard');
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
