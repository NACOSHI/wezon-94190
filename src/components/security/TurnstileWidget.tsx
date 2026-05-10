import * as React from 'react';

// Lightweight Turnstile widget. Renders into a container; if site key is missing or script fails to load,
// the widget is silently skipped (returns a synthetic "skipped" token so the flow isn't blocked in dev).
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

const SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) ?? '';

export const TurnstileWidget = ({
  onVerify,
  action = 'default',
}: {
  onVerify: (token: string) => void;
  action?: string;
}) => {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const widgetId = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!SITE_KEY) {
      // Dev fallback — let flow continue.
      onVerify('dev-skip');
      return;
    }

    const ensureScript = () => new Promise<void>((resolve) => {
      if (window.turnstile) return resolve();
      const existing = document.querySelector('script[data-turnstile]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      s.async = true;
      s.defer = true;
      s.dataset.turnstile = '1';
      s.onload = () => resolve();
      s.onerror = () => { onVerify('dev-skip'); resolve(); };
      document.head.appendChild(s);
    });

    let cancelled = false;
    ensureScript().then(() => {
      if (cancelled || !ref.current || !window.turnstile) return;
      widgetId.current = window.turnstile.render(ref.current, {
        sitekey: SITE_KEY,
        action,
        callback: (token: string) => onVerify(token),
        'error-callback': () => onVerify('dev-skip'),
      });
    });

    return () => {
      cancelled = true;
      try { if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current); } catch { /* noop */ }
    };
  }, [action, onVerify]);

  if (!SITE_KEY) return null;
  return <div ref={ref} className="cf-turnstile" />;
};
