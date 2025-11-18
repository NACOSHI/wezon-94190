import { useEffect, useState } from 'react';

interface AccessibilitySettings {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  screenReaderEnabled: boolean;
}

export const useAccessibility = () => {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    reducedMotion: false,
    highContrast: false,
    largeText: false,
    screenReaderEnabled: false
  });

  useEffect(() => {
    // Detect reduced motion preference
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSettings(prev => ({ ...prev, reducedMotion: reducedMotionQuery.matches }));

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      setSettings(prev => ({ ...prev, reducedMotion: e.matches }));
    };
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    // Detect high contrast preference
    const highContrastQuery = window.matchMedia('(prefers-contrast: more)');
    setSettings(prev => ({ ...prev, highContrast: highContrastQuery.matches }));

    const handleHighContrastChange = (e: MediaQueryListEvent) => {
      setSettings(prev => ({ ...prev, highContrast: e.matches }));
    };
    highContrastQuery.addEventListener('change', handleHighContrastChange);

    // Apply accessibility classes
    if (reducedMotionQuery.matches) {
      document.documentElement.classList.add('reduce-motion');
    }
    if (highContrastQuery.matches) {
      document.documentElement.classList.add('high-contrast');
    }

    // Detect screen reader
    const detectScreenReader = () => {
      const isScreenReader = navigator.userAgent.includes('VoiceOver') || 
                           navigator.userAgent.includes('TalkBack') ||
                           document.body.getAttribute('aria-live') !== null;
      setSettings(prev => ({ ...prev, screenReaderEnabled: isScreenReader }));
    };
    detectScreenReader();

    return () => {
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      highContrastQuery.removeEventListener('change', handleHighContrastChange);
    };
  }, []);

  const announceLiveRegion = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const liveRegion = document.createElement('div');
    liveRegion.setAttribute('aria-live', priority);
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className = 'sr-only';
    liveRegion.textContent = message;
    document.body.appendChild(liveRegion);
    setTimeout(() => document.body.removeChild(liveRegion), 1000);
  };

  const setFocusTrap = (container: HTMLElement) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey && document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    return () => container.removeEventListener('keydown', handleKeyDown);
  };

  return {
    settings,
    announceLiveRegion,
    setFocusTrap,
    isAccessibilityMode: settings.reducedMotion || settings.highContrast || settings.screenReaderEnabled
  };
};
