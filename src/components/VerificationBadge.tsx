import React from 'react';
import { Shield, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface VerificationBadgeProps {
  isVerified: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const VerificationBadge = ({ 
  isVerified, 
  className, 
  size = 'md',
  showText = true 
}: VerificationBadgeProps) => {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4', 
    lg: 'h-5 w-5'
  };

  if (!isVerified && !showText) {
    return null;
  }

  return (
    <Badge
      variant={isVerified ? "default" : "secondary"}
      className={cn(
        "flex items-center gap-1.5 font-medium",
        sizeClasses[size],
        isVerified 
          ? "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800" 
          : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
        className
      )}
    >
      {isVerified ? (
        <ShieldCheck className={iconSizes[size]} />
      ) : (
        <Shield className={iconSizes[size]} />
      )}
      {showText && (
        <span>
          {isVerified ? "ID Verified" : "Not Verified"}
        </span>
      )}
    </Badge>
  );
};