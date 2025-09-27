import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAdaptiveLoading } from '@/hooks/usePerformanceOptimization';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
  priority?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className,
  fallback = '/placeholder.svg',
  priority = false
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { getImageQuality } = useAdaptiveLoading();

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  const imageQuality = getImageQuality();
  const shouldLoad = imageQuality !== 'none';

  const displaySrc = hasError ? fallback : src;

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {shouldLoad && (
        <img
          src={displaySrc}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          loading={priority ? 'eager' : 'lazy'}
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            isLoaded ? "opacity-100" : "opacity-0",
            imageQuality === 'low' && "filter blur-sm",
            className
          )}
        />
      )}
      
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-muted flex items-center justify-center">
          <div className="w-8 h-8 rounded bg-muted-foreground/20" />
        </div>
      )}
    </div>
  );
};