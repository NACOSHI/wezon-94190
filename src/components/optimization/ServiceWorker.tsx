import type { ReactNode } from 'react';

let serviceWorkerBootstrapped = false;

const bootstrapServiceWorker = () => {
  if (serviceWorkerBootstrapped || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  serviceWorkerBootstrapped = true;

  queueMicrotask(() => {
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
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((r) => r.unregister());
      }).catch(() => {});
      window.caches?.keys?.().then((keys) => keys.forEach((k) => window.caches.delete(k))).catch(() => {});
      return;
    }

    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.error('SW registration failed:', err);
    });
  });
};

export const ServiceWorkerProvider = ({ children }: { children: ReactNode }) => {
  bootstrapServiceWorker();
  return <>{children}</>;
};
