// The browser Supabase client, loaded only when a component first needs it.
// Parts shown on every page (footer, streak, daily pop-up, language switch) use this, so the ~70 KB library
// is fetched after the page is on screen instead of before it.
export const browserClient = () => import('./browser').then((m) => m.createClient());
