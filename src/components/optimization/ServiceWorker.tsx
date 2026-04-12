import * as React from 'react';

export const ServiceWorkerProvider = ({ children }: { children: React.ReactNode }) => {
  React.useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.error('SW registration failed:', err);
      });
    }
  }, []);

  return <>{children}</>;
};
