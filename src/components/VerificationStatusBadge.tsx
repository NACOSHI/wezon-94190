import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ShieldCheck, ShieldAlert, ShieldQuestion, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { VerificationStatus } from '@/hooks/useVerificationStatus';

interface Props {
  status: VerificationStatus;
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  size?: 'sm' | 'md';
  className?: string;
}

const cfg: Record<VerificationStatus, { label: string; cls: string; Icon: React.ElementType; tip: string }> = {
  verified: { label: 'Verified', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300', Icon: ShieldCheck, tip: 'Physically verified by a Wezon agent' },
  pending: { label: 'Pending review', cls: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300', Icon: ShieldQuestion, tip: 'Verification submitted, awaiting admin review' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300', Icon: ShieldAlert, tip: 'Verification rejected — host action required' },
  revoked: { label: 'Revoked', cls: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300', Icon: ShieldAlert, tip: 'Property changed — re-verification required' },
  none: { label: 'Unverified', cls: 'bg-muted text-muted-foreground border-border', Icon: Shield, tip: 'No verification on file' },
};

export const VerificationStatusBadge: React.FC<Props> = ({ status, rejectionReason, verifiedAt, size = 'sm', className }) => {
  const c = cfg[status] ?? cfg.none;
  const Icon = c.Icon;
  const sz = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-1';
  const ic = size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  const badge = (
    <Badge className={cn('flex items-center gap-1 font-medium border', c.cls, sz, className)}>
      <Icon className={ic} />
      {c.label}
    </Badge>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{badge}</TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{c.tip}</p>
          {verifiedAt && <p className="text-xs text-muted-foreground mt-1">On {new Date(verifiedAt).toLocaleDateString()}</p>}
          {rejectionReason && <p className="text-xs text-red-500 mt-1 max-w-xs">{rejectionReason}</p>}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
