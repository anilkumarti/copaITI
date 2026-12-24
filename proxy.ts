import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

// Pages anyone can open without an account. '/' is the public home page.
const PUBLIC_PAGES = ['/', '/sample-paper', '/robots.txt', '/sitemap.xml', '/offline.html', '/sw.js', '/manifest.webmanifest'];
const PUBLIC_PREFIXES = ['/login', '/signup', '/forgot-password', '/admin/login', '/auth/', '/icons/', '/api/share', '/api/cron/'];

// Refreshes the Supabase session on each request and keeps signed-out users on /login.
// getClaims() checks the token's signature here instead of asking the sign-in server on every request.
// It only decides where to send people: every query is checked again by the database.
// Maintenance switch: set MAINTENANCE=1 in Vercel and redeploy to close the whole site (pages, form actions, API and
// cron) while the database is being moved. Only icons stay reachable for the page below. Off unless set.
const MAINTENANCE_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="60"><title>Upgrading · COPA ITI Prep</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f3f5f9;color:#0f172a}
main{max-width:420px;margin:24px;padding:28px;border-radius:20px;background:#fff;box-shadow:0 8px 30px rgba(15,23,42,.08);text-align:center}
img{width:56px;height:56px;border-radius:14px}h1{font-size:1.35rem;margin:14px 0 8px}p{color:#475569;line-height:1.5;margin:6px 0}</style></head>
<body><main><img src="/icons/icon-192.png" alt=""><h1>We are making the app faster</h1>
<p>COPA ITI Prep is being moved to a server in India. It will be back in a few minutes.</p>
<p>Your answers and progress are safe. This page reloads by itself.</p>
<p lang="hi">ऐप को तेज़ बनाया जा रहा है। कुछ ही मिनट में वापस आ जाएगा।</p></main></body></html>`;

export async function proxy(request: NextRequest) {
  if (process.env.MAINTENANCE === '1' && !request.nextUrl.pathname.startsWith('/icons/')) {
    return new NextResponse(MAINTENANCE_PAGE, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'retry-after': '300', 'cache-control': 'no-store' } });
  }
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
