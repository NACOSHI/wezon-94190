import { useState, useEffect } from 'react';

interface ToolsData {
  exchangeRates: {
    FCFA: number;
    USD: number;
    EUR: number;
    GHS: number;
    NGN: number;
  };
  tipGuide: {
    [key: string]: { standard: number; good: number; excellent: number };
  };
  unitConversions: any;
  lastUpdated: number;
}

const DEFAULT_DATA: ToolsData = {
  exchangeRates: {
    FCFA: 1,
    USD: 0.00165,
    EUR: 0.00152,
    GHS: 0.025,
    NGN: 2.65
  },
  tipGuide: {
    togo: { standard: 10, good: 15, excellent: 20 },
    benin: { standard: 10, good: 15, excellent: 20 },
    burkinafaso: { standard: 10, good: 15, excellent: 20 },
    ghana: { standard: 10, good: 15, excellent: 20 },
    ivorycoast: { standard: 10, good: 12, excellent: 15 },
    senegal: { standard: 10, good: 15, excellent: 20 }
  },
  unitConversions: {
    km: { mi: 0.621371, m: 1000, ft: 3280.84 },
    mi: { km: 1.60934, m: 1609.34, ft: 5280 },
    m: { km: 0.001, mi: 0.000621371, ft: 3.28084 },
    ft: { km: 0.0003048, mi: 0.000189394, m: 0.3048 },
    kg: { lb: 2.20462, g: 1000 },
    lb: { kg: 0.453592, g: 453.592 },
    g: { kg: 0.001, lb: 0.00220462 }
  },
  lastUpdated: Date.now()
};

const CACHE_KEY = 'wezon_tools_data';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export const useOfflineToolsData = () => {
  const [data, setData] = useState<ToolsData>(DEFAULT_DATA);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isStale, setIsStale] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Load cached data on mount
  useEffect(() => {
    const cachedData = localStorage.getItem(CACHE_KEY);
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData) as ToolsData;
        setData(parsed);
        
        // Check if data is stale (older than 24 hours)
        const age = Date.now() - parsed.lastUpdated;
        setIsStale(age > CACHE_DURATION);
      } catch (error) {
        console.error('Error loading cached tools data:', error);
      }
    }
  }, []);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Automatically fetch fresh data when coming online
      fetchFreshData();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-update stale data when online
  useEffect(() => {
    if (isOnline && isStale && !isUpdating) {
      fetchFreshData();
    }
  }, [isOnline, isStale, isUpdating]);

  const fetchFreshData = async () => {
    if (!isOnline || isUpdating) return;

    setIsUpdating(true);
    try {
      // In production, fetch from real APIs
      // For now, simulate API call with updated rates
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock: Add slight variation to exchange rates to simulate real updates
      const updatedRates = {
        FCFA: 1,
        USD: 0.00165 + (Math.random() * 0.00001 - 0.000005),
        EUR: 0.00152 + (Math.random() * 0.00001 - 0.000005),
        GHS: 0.025 + (Math.random() * 0.0001 - 0.00005),
        NGN: 2.65 + (Math.random() * 0.01 - 0.005)
      };

      const freshData: ToolsData = {
        ...data,
        exchangeRates: updatedRates,
        lastUpdated: Date.now()
      };

      setData(freshData);
      localStorage.setItem(CACHE_KEY, JSON.stringify(freshData));
      setIsStale(false);
    } catch (error) {
      console.error('Error fetching fresh data:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const manualRefresh = () => {
    if (isOnline) {
      fetchFreshData();
    }
  };

  const getDataAge = () => {
    const ageMs = Date.now() - data.lastUpdated;
    const ageMinutes = Math.floor(ageMs / (1000 * 60));
    const ageHours = Math.floor(ageMs / (1000 * 60 * 60));
    const ageDays = Math.floor(ageMs / (1000 * 60 * 60 * 24));

    if (ageDays > 0) return `${ageDays}j`;
    if (ageHours > 0) return `${ageHours}h`;
    if (ageMinutes > 0) return `${ageMinutes}m`;
    return 'à l\'instant';
  };

  return {
    data,
    isOnline,
    isStale,
    isUpdating,
    dataAge: getDataAge(),
    lastUpdated: new Date(data.lastUpdated),
    manualRefresh
  };
};
