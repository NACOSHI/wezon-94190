import { useEffect, useState } from 'react';

export const useConnectionQuality = () => {
  const [quality, setQuality] = useState<'good' | 'poor' | 'offline'>('good');
  const [downloadSpeed, setDownloadSpeed] = useState<number>(0);

  useEffect(() => {
    const updateConnectionInfo = () => {
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        if (connection) {
          setDownloadSpeed(connection.downlink);
          
          if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            setQuality('poor');
          } else {
            setQuality('good');
          }
        }
      }
    };

    updateConnectionInfo();
    const handleOnline = () => setQuality('good');
    const handleOffline = () => setQuality('offline');
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { quality, downloadSpeed };
};