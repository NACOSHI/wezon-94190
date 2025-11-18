import React, { useEffect } from 'react';
import { useAccessibility } from '@/hooks/useAccessibility';

interface AccessibilityWrapperProps {
  children: React.ReactNode;
}

export const AccessibilityWrapper: React.FC<AccessibilityWrapperProps> = ({ children }) => {
  const { settings, announceLiveRegion } = useAccessibility();

  useEffect(() => {
    // Announce route changes for screen readers
    const handleRouteChange = () => {
      const pageTitle = document.title;
      announceLiveRegion(`Navigated to ${pageTitle}`, 'polite');
    };

    window.addEventListener('popstate', handleRouteChange);
    return () => window.removeEventListener('popstate', handleRouteChange);
  }, [announceLiveRegion]);

  useEffect(() => {
    // Add skip to main content link
    const skipLink = document.getElementById('skip-to-content');
    if (!skipLink) {
      const link = document.createElement('a');
      link.id = 'skip-to-content';
      link.href = '#main-content';
      link.className = 'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-md';
      link.textContent = 'Skip to main content';
      document.body.insertBefore(link, document.body.firstChild);
    }

    // Add main landmark if not present
    const main = document.querySelector('main');
    if (!main) {
      const content = document.getElementById('root');
      if (content && content.firstElementChild) {
        const mainElement = document.createElement('main');
        mainElement.id = 'main-content';
        mainElement.setAttribute('role', 'main');
        while (content.firstChild) {
          mainElement.appendChild(content.firstChild);
        }
        content.appendChild(mainElement);
      }
    }
  }, []);

  return (
    <div
      data-reduced-motion={settings.reducedMotion}
      data-high-contrast={settings.highContrast}
      data-screen-reader={settings.screenReaderEnabled}
    >
      {children}
      {/* Live region for announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        id="aria-live-region"
      />
    </div>
  );
};
