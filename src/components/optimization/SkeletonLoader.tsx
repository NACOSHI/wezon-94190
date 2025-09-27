import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular' | 'card';
}

export const Skeleton = ({ className, variant = 'rectangular' }: SkeletonProps) => {
  const baseClasses = "animate-pulse bg-muted";
  
  const variantClasses = {
    text: "h-4 rounded",
    circular: "rounded-full",
    rectangular: "rounded-md",
    card: "rounded-lg"
  };

  return (
    <div 
      className={cn(
        baseClasses, 
        variantClasses[variant], 
        className
      )} 
    />
  );
};

export const PropertyCardSkeleton = () => (
  <div className="border rounded-lg p-4 space-y-4">
    <Skeleton className="h-48 w-full" variant="card" />
    <div className="space-y-2">
      <Skeleton className="h-6 w-3/4" variant="text" />
      <Skeleton className="h-4 w-1/2" variant="text" />
      <Skeleton className="h-4 w-2/3" variant="text" />
    </div>
    <div className="flex justify-between items-center">
      <Skeleton className="h-6 w-20" variant="text" />
      <Skeleton className="h-8 w-24" variant="rectangular" />
    </div>
  </div>
);

export const RestaurantCardSkeleton = () => (
  <div className="border rounded-lg p-4 space-y-4">
    <Skeleton className="h-32 w-full" variant="card" />
    <div className="space-y-2">
      <Skeleton className="h-5 w-2/3" variant="text" />
      <Skeleton className="h-4 w-1/2" variant="text" />
      <Skeleton className="h-4 w-3/4" variant="text" />
    </div>
  </div>
);