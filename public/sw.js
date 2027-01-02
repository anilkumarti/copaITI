/* COPA ITI Prep service worker.
   Caches the app shell (scripts, styles, icons), an offline page, and test pages the student has opened,
   so a test can be reopened without a connection. Other pages are always fetched fresh.
   Test pages are cleared when the student signs out (the login page tells us). */
const STATIC = 'copa-static-v3'; // v3: red CI COPA app icons (v2: offline page that retries)
const PAGES = 'copa-pages-v1';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(['/offline.html', '/icons/icon-192.png'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ![STATIC, PAGES].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'clear-pages') e.waitUntil(caches.delete(PAGES));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase and everything else: straight to the network
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return;

  // Versioned build files never change: cache first.
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); caches.open(STATIC).then((c) => c.put(req, copy)); return res; })),
    );
    return;
  }

  if (req.mode === 'navigate') {
    const isTest = url.pathname.startsWith('/test/');
    // One quiet retry first: a single failed request on a patchy connection should not show the offline page.
    const load = () => fetch(req).catch((err) => {
      if (!self.navigator.onLine) throw err;
      return new Promise((r) => setTimeout(r, 700)).then(() => fetch(req));
    });
    e.respondWith(
      load()
        .then((res) => {
          if (isTest && res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(async () => (isTest && (await caches.match(req))) || (await caches.match('/offline.html')) || Response.error()),
    );
  }
});

// Challenge and streak notifications sent by the server (encrypted for this browser only).
self.addEventListener('push', (e) => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch { m = { body: e.data ? e.data.text() : '' }; }
  const url = typeof m.url === 'string' && m.url.startsWith('/') ? m.url : '/dashboard';
  e.waitUntil(self.registration.showNotification(m.title || 'COPA Prep', {
    body: m.body || '', icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: m.tag || undefined, renotify: !!m.tag, data: { url },
  }));
});

// Tapping a reminder or notification opens the page it is about.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/dashboard';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
      return self.clients.openWindow(url);
    }),
  );
});
