import { useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AnalyticsEvent {
  event_name: string;
  event_data?: Record<string, any>;
  user_id?: string;
  session_id?: string;
}

export const useAnalytics = () => {
  const sessionId = (() => {
    if (typeof window !== 'undefined') {
      let id = sessionStorage.getItem('analytics_session_id');
      if (!id) {
        id = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem('analytics_session_id', id);
      }
      return id;
    }
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  })();

  // Track an event
  const track = useCallback(async (
    eventName: string,
    eventData: Record<string, any> = {},
    userId?: string
  ) => {
    try {
      // Get user if not provided
      if (!userId) {
        const { data: { user } } = await supabase.auth.getUser();
        userId = user?.id;
      }

      // Add additional context
      const enrichedData = {
        ...eventData,
        timestamp: new Date().toISOString(),
        url: typeof window !== 'undefined' ? window.location.href : '',
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        screen_size: typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : '',
        viewport_size: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : ''
      };

      // Store in Supabase
      const { error } = await supabase
        .from('analytics_events')
        .insert({
          event_name: eventName,
          event_data: enrichedData,
          user_id: userId || null,
          session_id: sessionId
        });

      if (error) {
        console.error('Analytics tracking error:', error);
      }
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }, [sessionId]);

  // Page view tracking
  const trackPageView = useCallback((pageName?: string) => {
    const page = pageName || (typeof window !== 'undefined' ? window.location.pathname : '');
    track('page_view', { page });
  }, [track]);

  // User interaction tracking
  const trackClick = useCallback((element: string, context?: Record<string, any>) => {
    track('click', { element, ...context });
  }, [track]);

  // Search tracking
  const trackSearch = useCallback((query: string, filters?: Record<string, any>, results?: number) => {
    track('search', { query, filters, results });
  }, [track]);

  // Booking tracking
  const trackBooking = useCallback((stage: string, bookingData?: Record<string, any>) => {
    track(`booking_${stage}`, bookingData);
  }, [track]);

  // Error tracking
  const trackError = useCallback((error: string, context?: Record<string, any>) => {
    track('error', { error, context });
  }, [track]);

  // Performance tracking
  const trackPerformance = useCallback((metric: string, value: number, context?: Record<string, any>) => {
    track('performance', { metric, value, ...context });
  }, [track]);

  // User engagement tracking
  const trackEngagement = useCallback((action: string, duration?: number, context?: Record<string, any>) => {
    track('engagement', { action, duration, ...context });
  }, [track]);

  // Conversion tracking
  const trackConversion = useCallback((event: string, value?: number, context?: Record<string, any>) => {
    track('conversion', { event, value, ...context });
  }, [track]);

  // Feature usage tracking
  const trackFeatureUsage = useCallback((feature: string, action: string, context?: Record<string, any>) => {
    track('feature_usage', { feature, action, ...context });
  }, [track]);

  // Auto-track page views on route changes
  useEffect(() => {
    trackPageView();
    
    // Track session start
    track('session_start', {
      platform: typeof navigator !== 'undefined' ? navigator.platform : '',
      language: typeof navigator !== 'undefined' ? navigator.language : ''
    });

    // Track page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        track('page_blur');
      } else {
        track('page_focus');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Track scroll depth
    let maxScroll = 0;
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      );
      if (scrollPercent > maxScroll) {
        maxScroll = scrollPercent;
        if (scrollPercent >= 25 && scrollPercent < 50) {
          track('scroll_depth', { depth: '25%' });
        } else if (scrollPercent >= 50 && scrollPercent < 75) {
          track('scroll_depth', { depth: '50%' });
        } else if (scrollPercent >= 75 && scrollPercent < 90) {
          track('scroll_depth', { depth: '75%' });
        } else if (scrollPercent >= 90) {
          track('scroll_depth', { depth: '90%' });
        }
      }
    };

    window.addEventListener('scroll', handleScroll);

    // Track session end on page unload
    const handleUnload = () => {
      track('session_end', {
        duration: Date.now() - parseInt(sessionId.split('_')[1])
      });
    };

    window.addEventListener('beforeunload', handleUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [track, trackPageView, sessionId]);

  return {
    track,
    trackPageView,
    trackClick,
    trackSearch,
    trackBooking,
    trackError,
    trackPerformance,
    trackEngagement,
    trackConversion,
    trackFeatureUsage,
    sessionId
  };
};