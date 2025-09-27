import { useEffect, useCallback, useMemo, useRef, useState } from 'react';

import { useConnectionQuality } from './performance/useConnectionQuality';
import { useOptimizedSearch } from './performance/useOptimizedSearch';
import { useBatteryOptimization } from './performance/useBatteryOptimization';

// Adaptive loading based on connection
export const useAdaptiveLoading = () => {
  const { quality } = useConnectionQuality();

  const getImageQuality = useCallback(() => {
    switch (quality) {
      case 'poor':
        return 'low';
      case 'offline':
        return 'none';
      default:
        return 'high';
    }
  }, [quality]);

  const getUpdateFrequency = useCallback(() => {
    switch (quality) {
      case 'poor':
        return 10000; // 10 seconds
      case 'offline':
        return 60000; // 1 minute
      default:
        return 2000; // 2 seconds
    }
  }, [quality]);

  return { getImageQuality, getUpdateFrequency };
};

// Memory usage monitoring
export const useMemoryMonitoring = () => {
  const [memoryInfo, setMemoryInfo] = useState<any>(null);

  useEffect(() => {
    const updateMemoryInfo = () => {
      if ('memory' in performance) {
        setMemoryInfo((performance as any).memory);
      }
    };

    updateMemoryInfo();
    const interval = setInterval(updateMemoryInfo, 5000);

    return () => clearInterval(interval);
  }, []);

  const isMemoryPressure = useMemo(() => {
    if (!memoryInfo) return false;
    const usageRatio = memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit;
    return usageRatio > 0.8; // 80% threshold
  }, [memoryInfo]);

  return { memoryInfo, isMemoryPressure };
};

// Lazy loading with intersection observer
export const useLazyLoading = (options = {}) => {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px',
        ...options
      }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return { elementRef, isVisible };
};

export { useOptimizedSearch, useBatteryOptimization };

// Combined performance hook
export const usePerformanceOptimization = () => {
  const connectionQuality = useConnectionQuality();
  const adaptiveLoading = useAdaptiveLoading();
  const memoryMonitoring = useMemoryMonitoring();
  const batteryOptimization = useBatteryOptimization();

  const shouldReduceAnimations = useMemo(() => {
    return (
      connectionQuality.quality === 'poor' ||
      memoryMonitoring.isMemoryPressure ||
      batteryOptimization.isLowBattery
    );
  }, [connectionQuality.quality, memoryMonitoring.isMemoryPressure, batteryOptimization.isLowBattery]);

  const shouldReduceUpdates = useMemo(() => {
    return (
      connectionQuality.quality === 'poor' ||
      batteryOptimization.getOptimizationLevel() === 'aggressive'
    );
  }, [connectionQuality.quality, batteryOptimization]);

  return {
    connectionQuality,
    adaptiveLoading,
    memoryMonitoring,
    batteryOptimization,
    shouldReduceAnimations,
    shouldReduceUpdates
  };
};