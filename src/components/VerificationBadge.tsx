import React from 'react';
import { Shield, ShieldCheck, UserCheck, Star, Car, UtensilsCrossed, Home, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type VerificationType = 'agent' | 'id' | 'hygiene' | 'safety' | 'quality';

interface VerificationBadgeProps {
  isVerified: boolean;
  type?: VerificationType;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  rating?: number;
  verifiedDate?: string;
}

const verificationConfig: Record<VerificationType, {
  icon: React.ElementType;
  label: string;
  verifiedLabel: string;
  color: string;
  description: string;
}> = {
  agent: {
    icon: UserCheck,
    label: 'Not Verified',
    verifiedLabel: 'Verified by Agent',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    description: 'Physically verified by a Wezon agent'
  },
  id: {
    icon: ShieldCheck,
    label: 'Not Verified',
    verifiedLabel: 'ID Verified',
    color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    description: 'Identity document verified'
  },
  hygiene: {
    icon: UtensilsCrossed,
    label: 'Not Rated',
    verifiedLabel: 'Hygiene Certified',
    color: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-900/30 dark:text-teal-400 dark:border-teal-800',
    description: 'Meets hygiene and cleanliness standards'
  },
  safety: {
    icon: Shield,
    label: 'Not Inspected',
    verifiedLabel: 'Safety Inspected',
    color: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800',
    description: 'Vehicle safety inspection completed'
  },
  quality: {
    icon: Star,
    label: 'Not Rated',
    verifiedLabel: 'Quality Rated',
    color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800',
    description: 'Quality standards verified'
  }
};

export const VerificationBadge = ({ 
  isVerified, 
  type = 'id',
  className, 
  size = 'md',
  showText = true,
  rating,
  verifiedDate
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

  const config = verificationConfig[type];
  const Icon = config.icon;

  if (!isVerified && !showText) {
    return null;
  }

  const badge = (
    <Badge
      variant={isVerified ? "default" : "secondary"}
      className={cn(
        "flex items-center gap-1.5 font-medium transition-all",
        sizeClasses[size],
        isVerified 
          ? config.color
          : "bg-muted text-muted-foreground border-border",
        className
      )}
    >
      {isVerified ? (
        <Icon className={cn(iconSizes[size], "flex-shrink-0")} />
      ) : (
        <Shield className={cn(iconSizes[size], "flex-shrink-0")} />
      )}
      {showText && (
        <span className="whitespace-nowrap">
          {isVerified ? config.verifiedLabel : config.label}
        </span>
      )}
      {rating !== undefined && isVerified && (
        <span className="ml-1 font-bold">{rating}/5</span>
      )}
    </Badge>
  );

  if (isVerified && (verifiedDate || config.description)) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            {badge}
          </TooltipTrigger>
          <TooltipContent>
            <p className="font-medium">{config.description}</p>
            {verifiedDate && (
              <p className="text-xs text-muted-foreground mt-1">
                Verified on {new Date(verifiedDate).toLocaleDateString()}
              </p>
            )}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return badge;
};

// Compact agent verification badge for cards
export const AgentVerifiedBadge = ({ 
  isVerified = true,
  size = 'sm',
  className 
}: { 
  isVerified?: boolean; 
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) => (
  <VerificationBadge 
    isVerified={isVerified} 
    type="agent" 
    size={size}
    showText={true}
    className={className}
  />
);

// Hygiene rating badge for restaurants
export const HygieneRatingBadge = ({ 
  rating,
  size = 'sm',
  className 
}: { 
  rating: number; 
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) => (
  <VerificationBadge 
    isVerified={rating >= 3} 
    type="hygiene" 
    size={size}
    rating={rating}
    showText={true}
    className={className}
  />
);

// Safety inspection badge for vehicles
export const SafetyInspectedBadge = ({ 
  isInspected = true,
  rating,
  size = 'sm',
  className 
}: { 
  isInspected?: boolean;
  rating?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) => (
  <VerificationBadge 
    isVerified={isInspected} 
    type="safety" 
    size={size}
    rating={rating}
    showText={true}
    className={className}
  />
);
