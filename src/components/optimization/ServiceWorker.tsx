import React, { useEffect, type ReactNode } from 'react';

export const ServiceWorkerProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', async () => {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js');
          console.log('Service Worker registered:', registration);
        } catch (error) {
          console.error('Service Worker registration failed:', error);
        }
      });
    }
  }, []);

  return <>{children}</>;
};
