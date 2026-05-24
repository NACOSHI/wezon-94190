import * as React from 'react';
const { useEffect } = React;

export const ServiceWorkerProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const isInIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    const isPreviewHost =
      window.location.hostname.includes('lovableproject.com') ||
      window.location.hostname.includes('lovable.app') ||
      window.location.hostname.includes('id-preview--');

    if (isInIframe || isPreviewHost) {
      // Unregister any stale SW in preview/iframe to avoid serving cached chunks
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      }).catch(() => {});
      caches?.keys?.().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
      return;
    }

    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.error('SW registration failed:', err);
    });
  }, []);

  return <>{children}</>;
};
