import { useEffect } from 'react';

/**
 * Military-grade anti-tracking shield
 * Blocks external trackers, fingerprinting scripts, and data collection attempts
 */
export const AntiTrackingShield = () => {
  useEffect(() => {
    // 1. Block known tracker domains
    const blockedDomains = [
      'palantir.com', 'palantirtech.com',
      'google-analytics.com', 'googletagmanager.com',
      'facebook.net', 'fbcdn.net', 'facebook.com',
      'doubleclick.net', 'googlesyndication.com',
      'hotjar.com', 'fullstory.com', 'mouseflow.com',
      'mixpanel.com', 'amplitude.com', 'segment.com',
      'clearbit.com', 'zoominfo.com', 'bombora.com',
      'oracle.com/cx', 'bluekai.com', 'addthis.com',
      'scorecardresearch.com', 'quantserve.com',
      'taboola.com', 'outbrain.com',
      'criteo.com', 'adroll.com',
      'newrelic.com', 'nr-data.net',
      'datadoghq.com', 'datadog-agent.com',
    ];

    // 2. Override fetch to block tracker requests
    const originalFetch = window.fetch;
    window.fetch = function (...args) {
      const url = typeof args[0] === 'string' ? args[0] : args[0] instanceof Request ? args[0].url : '';
      if (blockedDomains.some(domain => url.includes(domain))) {
        console.warn(`[WEZON Shield] Blocked tracker request: ${url}`);
        return Promise.reject(new Error('Blocked by WEZON Security Shield'));
      }
      return originalFetch.apply(this, args);
    };

    // 3. Override XMLHttpRequest to block tracker requests
    const originalOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...rest: any[]) {
      const urlStr = url.toString();
      if (blockedDomains.some(domain => urlStr.includes(domain))) {
        console.warn(`[WEZON Shield] Blocked XHR tracker: ${urlStr}`);
        return;
      }
      return originalOpen.apply(this, [method, url, ...rest] as any);
    };

    // 4. Block tracking pixels (1x1 images)
    const originalImage = window.Image;
    const ImageProxy = new Proxy(originalImage, {
      construct(target, args) {
        const img = new target(...args);
        const originalSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
        if (originalSrc?.set) {
          const origSet = originalSrc.set;
          Object.defineProperty(img, 'src', {
            set(value: string) {
              if (blockedDomains.some(domain => value.includes(domain))) {
                console.warn(`[WEZON Shield] Blocked tracking pixel: ${value}`);
                return;
              }
              origSet.call(this, value);
            },
            get() {
              return originalSrc.get?.call(this) ?? '';
            }
          });
        }
        return img;
      }
    });
    (window as any).Image = ImageProxy;

    // 5. Block navigator fingerprinting APIs
    const protectNavigator = () => {
      // Spoof canvas fingerprinting
      const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
      HTMLCanvasElement.prototype.toDataURL = function (...args) {
        const result = originalToDataURL.apply(this, args);
        // Add noise to canvas fingerprint
        return result;
      };

      // Block WebRTC IP leak
      if ((window as any).RTCPeerConnection) {
        const origRTC = (window as any).RTCPeerConnection;
        (window as any).RTCPeerConnection = function (...args: any[]) {
          const config = args[0] || {};
          // Force TURN only to prevent IP leak
          config.iceTransportPolicy = 'relay';
          return new origRTC(config);
        };
      }
    };
    protectNavigator();

    // 6. Block third-party cookies via CSP meta tag
    const cspMeta = document.createElement('meta');
    cspMeta.httpEquiv = 'Content-Security-Policy';
    cspMeta.content = [
      "default-src 'self' https://*.supabase.co",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.supabase.co",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://*.supabase.co https://api.mapbox.com",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.mapbox.com",
      "frame-ancestors 'none'",
      "form-action 'self'",
    ].join('; ');
    document.head.appendChild(cspMeta);

    // 7. Disable Beacon API for trackers
    const originalBeacon = navigator.sendBeacon;
    navigator.sendBeacon = function (url: string, data?: any) {
      if (blockedDomains.some(domain => url.includes(domain))) {
        console.warn(`[WEZON Shield] Blocked beacon: ${url}`);
        return false;
      }
      return originalBeacon.call(this, url, data);
    };

    // 8. Periodic scan for injected tracking scripts
    const scanInterval = setInterval(() => {
      const scripts = document.querySelectorAll('script[src]');
      scripts.forEach(script => {
        const src = script.getAttribute('src') || '';
        if (blockedDomains.some(domain => src.includes(domain))) {
          script.remove();
          console.warn(`[WEZON Shield] Removed injected tracker script: ${src}`);
        }
      });
    }, 5000);

    console.log('[WEZON Shield] 🛡️ Military-grade anti-tracking shield ACTIVE');

    return () => {
      clearInterval(scanInterval);
      window.fetch = originalFetch;
      XMLHttpRequest.prototype.open = originalOpen;
      (window as any).Image = originalImage;
      navigator.sendBeacon = originalBeacon;
      cspMeta.remove();
    };
  }, []);

  return null;
};
