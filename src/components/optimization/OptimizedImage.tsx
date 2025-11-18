import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAdaptiveLoading } from '@/hooks/usePerformanceOptimization';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  fallback?: string;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className,
  fallback = '/placeholder.svg',
  priority = false,
  sizes = '100vw',
  width,
  height
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const { getImageQuality } = useAdaptiveLoading();

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  const imageQuality = getImageQuality();
  const shouldLoad = imageQuality !== 'none';

  const displaySrc = hasError ? fallback : src;

  // Generate srcset for responsive images
  const generateSrcSet = (baseSrc: string) => {
    if (baseSrc.startsWith('data:') || baseSrc.includes('placeholder')) return undefined;
    
    const widths = [320, 640, 768, 1024, 1280, 1536];
    return widths
      .map(w => `${baseSrc}?w=${w}&q=${imageQuality === 'high' ? 85 : 60} ${w}w`)
      .join(', ');
  };

  // Convert to WebP/AVIF if supported
  const getOptimizedUrl = (url: string) => {
    if (url.startsWith('data:') || url.includes('placeholder')) return url;
    
    const supportsAvif = document.createElement('canvas')
      .toDataURL('image/avif')
      .indexOf('data:image/avif') === 0;
    
    const supportsWebp = document.createElement('canvas')
      .toDataURL('image/webp')
      .indexOf('data:image/webp') === 0;

    if (supportsAvif) return `${url}?format=avif`;
    if (supportsWebp) return `${url}?format=webp`;
    return url;
  };

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {shouldLoad && (
        <picture>
          <source 
            type="image/avif" 
            srcSet={generateSrcSet(displaySrc)} 
            sizes={sizes}
          />
          <source 
            type="image/webp" 
            srcSet={generateSrcSet(displaySrc)} 
            sizes={sizes}
          />
          <img
            src={getOptimizedUrl(displaySrc)}
            srcSet={generateSrcSet(displaySrc)}
            sizes={sizes}
            alt={alt}
            width={width}
            height={height}
            onLoad={handleLoad}
            onError={handleError}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={cn(
              "w-full h-full object-cover transition-opacity duration-300",
              isLoaded ? "opacity-100" : "opacity-0",
              imageQuality === 'low' && "filter blur-sm",
              className
            )}
          />
        </picture>
      )}
      
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-muted flex items-center justify-center">
          <div className="w-8 h-8 rounded bg-muted-foreground/20" />
        </div>
      )}
    </div>
  );
};