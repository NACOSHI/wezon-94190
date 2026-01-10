import React, { useEffect, type ReactNode } from 'react';
import { toast } from '@/hooks/use-toast';

export const ServiceWorkerProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', async () => {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js');
          console.log('Service Worker registered:', registration);

          // Check for updates
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  toast({
                    title: "App Updated",
                    description: "A new version is available. Refresh to update.",
                    action: (
                      <button 
                        onClick={() => window.location.reload()}
                        className="bg-primary text-primary-foreground px-3 py-1 rounded text-sm"
                      >
                        Refresh
                      </button>
                    )
                  });
                }
              });
            }
          });

        } catch (error) {
          console.error('Service Worker registration failed:', error);
        }
      });
    }
  }, []);

  return <>{children}</>;
};