import { useState, useEffect, useCallback } from 'react';

interface LowDataModeState {
  isEnabled: boolean;
  imageQuality: 'low' | 'medium' | 'high';
  disableAnimations: boolean;
  compressImages: boolean;
  lazyLoadDistance: number;
}

const STORAGE_KEY = 'wezon-low-data-mode';

export const useLowDataMode = () => {
  const [state, setState] = useState<LowDataModeState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    // Auto-detect based on connection
    const connection = (navigator as any).connection;
    const isSlowConnection = connection && 
      (connection.saveData || 
       connection.effectiveType === '2g' || 
       connection.effectiveType === 'slow-2g');
    
    return {
      isEnabled: isSlowConnection || false,
      imageQuality: isSlowConnection ? 'low' : 'high',
      disableAnimations: isSlowConnection || false,
      compressImages: isSlowConnection || false,
      lazyLoadDistance: isSlowConnection ? 100 : 300,
    };
  });

  const [connectionInfo, setConnectionInfo] = useState({
    effectiveType: 'unknown',
    downlink: 0,
    rtt: 0,
    saveData: false
  });

  useEffect(() => {
    const connection = (navigator as any).connection;
    if (connection) {
      const updateConnectionInfo = () => {
        setConnectionInfo({
          effectiveType: connection.effectiveType || 'unknown',
          downlink: connection.downlink || 0,
          rtt: connection.rtt || 0,
          saveData: connection.saveData || false
        });
        
        // Auto-enable low data mode on slow connections
        if (connection.saveData || 
            connection.effectiveType === '2g' || 
            connection.effectiveType === 'slow-2g') {
          enableLowDataMode();
        }
      };
      
      updateConnectionInfo();
      connection.addEventListener('change', updateConnectionInfo);
      return () => connection.removeEventListener('change', updateConnectionInfo);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    
    // Apply CSS class for animations
    if (state.disableAnimations) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
  }, [state]);

  const enableLowDataMode = useCallback(() => {
    setState({
      isEnabled: true,
      imageQuality: 'low',
      disableAnimations: true,
      compressImages: true,
      lazyLoadDistance: 100,
    });
  }, []);

  const disableLowDataMode = useCallback(() => {
    setState({
      isEnabled: false,
      imageQuality: 'high',
      disableAnimations: false,
      compressImages: false,
      lazyLoadDistance: 300,
    });
  }, []);

  const toggleLowDataMode = useCallback(() => {
    setState(prev => prev.isEnabled ? {
      isEnabled: false,
      imageQuality: 'high',
      disableAnimations: false,
      compressImages: false,
      lazyLoadDistance: 300,
    } : {
      isEnabled: true,
      imageQuality: 'low',
      disableAnimations: true,
      compressImages: true,
      lazyLoadDistance: 100,
    });
  }, []);

  const getOptimizedImageUrl = useCallback((url: string, width?: number) => {
    if (!state.compressImages || !url) return url;
    
    // For Supabase storage URLs, add transform parameters
    if (url.includes('supabase')) {
      const quality = state.imageQuality === 'low' ? 30 : state.imageQuality === 'medium' ? 60 : 80;
      const targetWidth = width || (state.imageQuality === 'low' ? 200 : state.imageQuality === 'medium' ? 400 : 800);
      return `${url}?width=${targetWidth}&quality=${quality}`;
    }
    
    return url;
  }, [state.compressImages, state.imageQuality]);

  return {
    ...state,
    connectionInfo,
    enableLowDataMode,
    disableLowDataMode,
    toggleLowDataMode,
    getOptimizedImageUrl,
  };
};
