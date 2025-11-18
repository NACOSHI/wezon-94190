import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface ErrorInfo {
  message: string;
  stack?: string;
  componentStack?: string;
  url: string;
  userAgent: string;
  timestamp: string;
  userId?: string;
}

interface PerformanceMetrics {
  route: string;
  loadTime: number;
  ttfb: number;
  fcp: number;
  lcp: number;
  cls: number;
  fid: number;
  timestamp: string;
}

interface FunnelEvent {
  step: string;
  action: string;
  duration?: number;
  metadata?: Record<string, any>;
  timestamp: string;
}

class TelemetryService {
  private static instance: TelemetryService;
  private errorQueue: ErrorInfo[] = [];
  private metricsQueue: PerformanceMetrics[] = [];
  private funnelQueue: FunnelEvent[] = [];
  private funnelStartTimes: Map<string, number> = new Map();

  static getInstance() {
    if (!TelemetryService.instance) {
      TelemetryService.instance = new TelemetryService();
    }
    return TelemetryService.instance;
  }

  init() {
    // Error tracking
    window.addEventListener('error', (event) => {
      this.captureError({
        message: event.message,
        stack: event.error?.stack,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.captureError({
        message: event.reason?.message || 'Unhandled Promise Rejection',
        stack: event.reason?.stack,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      });
    });

    // Performance metrics
    this.observePerformance();
  }

  captureError(error: ErrorInfo) {
    console.error('[Telemetry] Error captured:', error);
    this.errorQueue.push(error);
    this.flush();
  }

  captureMetrics(metrics: PerformanceMetrics) {
    this.metricsQueue.push(metrics);
    this.flush();
  }

  // Funnel tracking (search → view → book)
  startFunnel(step: string) {
    this.funnelStartTimes.set(step, Date.now());
  }

  trackFunnelStep(step: string, action: string, metadata?: Record<string, any>) {
    const startTime = this.funnelStartTimes.get(step);
    const duration = startTime ? Date.now() - startTime : undefined;

    const event: FunnelEvent = {
      step,
      action,
      duration,
      metadata,
      timestamp: new Date().toISOString()
    };

    this.funnelQueue.push(event);
    this.flush();
  }

  private observePerformance() {
    if ('PerformanceObserver' in window) {
      // Largest Contentful Paint (LCP)
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1] as any;
          console.log('[Performance] LCP:', lastEntry.renderTime || lastEntry.loadTime);
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (e) {
        console.warn('[Performance] LCP observer not supported');
      }

      // First Input Delay (FID)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry: any) => {
            console.log('[Performance] FID:', entry.processingStart - entry.startTime);
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (e) {
        console.warn('[Performance] FID observer not supported');
      }

      // Cumulative Layout Shift (CLS)
      try {
        const clsObserver = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              console.log('[Performance] CLS:', entry.value);
            }
          });
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (e) {
        console.warn('[Performance] CLS observer not supported');
      }
    }

    // Navigation timing
    if ('performance' in window && 'getEntriesByType' in performance) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const navTiming = performance.getEntriesByType('navigation')[0] as any;
          if (navTiming) {
            console.log('[Performance] Navigation:', {
              loadTime: navTiming.loadEventEnd - navTiming.fetchStart,
              ttfb: navTiming.responseStart - navTiming.requestStart,
              domInteractive: navTiming.domInteractive - navTiming.fetchStart
            });
          }
        }, 0);
      });
    }
  }

  private async flush() {
    if (this.errorQueue.length === 0 && this.metricsQueue.length === 0 && this.funnelQueue.length === 0) {
      return;
    }

    const data = {
      errors: [...this.errorQueue],
      metrics: [...this.metricsQueue],
      funnel: [...this.funnelQueue]
    };

    // Clear queues
    this.errorQueue = [];
    this.metricsQueue = [];
    this.funnelQueue = [];

    // Send to backend (non-blocking)
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/telemetry', JSON.stringify(data));
      } else {
        fetch('/api/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
          keepalive: true
        }).catch(() => {
          // Silently fail
        });
      }
    } catch (e) {
      // Silently fail - don't disrupt user experience
    }
  }
}

export const useCrashTelemetry = () => {
  const location = useLocation();

  useEffect(() => {
    const telemetry = TelemetryService.getInstance();
    telemetry.init();
  }, []);

  useEffect(() => {
    const telemetry = TelemetryService.getInstance();
    telemetry.captureMetrics({
      route: location.pathname,
      loadTime: performance.now(),
      ttfb: 0,
      fcp: 0,
      lcp: 0,
      cls: 0,
      fid: 0,
      timestamp: new Date().toISOString()
    });
  }, [location]);

  return {
    trackError: (error: Error) => {
      TelemetryService.getInstance().captureError({
        message: error.message,
        stack: error.stack,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      });
    },
    trackFunnelStart: (step: string) => {
      TelemetryService.getInstance().startFunnel(step);
    },
    trackFunnelStep: (step: string, action: string, metadata?: Record<string, any>) => {
      TelemetryService.getInstance().trackFunnelStep(step, action, metadata);
    }
  };
};
