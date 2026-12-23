'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Registers the service worker, clears saved test pages when the student is on the sign-in screen,
// and offers an "Install app" prompt (Chrome/Android) or a hint (iPhone Safari).
export default function PwaRegister({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [earned, setEarned] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
    const dismissed = (() => { try { return window.localStorage.getItem('copa:install-dismissed') === '1'; } catch { return false; } })();
    setHidden(!!standalone || dismissed);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone);
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    try {
      if (pathname.startsWith('/result')) window.localStorage.setItem('copa:finished-test', '1');
      setEarned(window.localStorage.getItem('copa:finished-test') === '1');
    } catch { /* ignore */ }
    if (pathname.startsWith('/login') && 'serviceWorker' in navigator) {
      navigator.serviceWorker.controller?.postMessage('clear-pages');
      // Signed out: stop this device getting the last student's notifications.
      navigator.serviceWorker.getRegistration().then((r) => r?.pushManager?.getSubscription()).then((s) => s?.unsubscribe()).catch(() => {});
    }
  }, [pathname]);

  const dismiss = () => {
    setHidden(true);
    try { window.localStorage.setItem('copa:install-dismissed', '1'); } catch { /* ignore */ }
  };
  if (!signedIn || hidden || !earned || !(evt || ios) || pathname !== '/progress') return null;
  return (
    <div className="install-banner" role="region" aria-label="Install the app">
      <div>
        <b>Install COPA Prep</b>
        <span>{evt ? 'Add it to your home screen: opens like an app and works with a weak connection.' : 'On iPhone: tap Share, then “Add to Home Screen”.'}</span>
      </div>
      <div className="install-actions">
        {evt && <button className="btn" type="button" onClick={async () => { await evt.prompt(); setEvt(null); dismiss(); }}>Install</button>}
        <button className="btn secondary" type="button" onClick={dismiss}>Not now</button>
      </div>
    </div>
  );
}
