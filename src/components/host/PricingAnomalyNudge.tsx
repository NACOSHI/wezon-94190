import * as React from 'react';
import { AlertTriangle, TrendingDown, TrendingUp } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { usePricingAlertsForProperty } from '@/hooks/usePricingAnomaly';

interface Props {
  propertyId: string;
}

export const PricingAnomalyNudge: React.FC<Props> = ({ propertyId }) => {
  const { alerts } = usePricingAlertsForProperty(propertyId);
  const a = alerts[0];
  if (!a) return null;

  const ratio = Number(a.current_price) / Math.max(Number(a.baseline_mean), 1);
  const isHigh = a.z_score > 0;
  const variant = a.severity === 'block' ? 'destructive' : 'default';

  return (
    <Alert variant={variant as any} className="my-3">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle className="flex items-center gap-2">
        {isHigh ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
        Prix {isHigh ? 'au-dessus' : 'en-dessous'} de la moyenne
        {a.severity === 'block' && ' — révision requise'}
      </AlertTitle>
      <AlertDescription className="text-sm">
        Votre prix ({Number(a.current_price).toLocaleString()} XOF) est{' '}
        <strong>{ratio.toFixed(1)}×</strong> la moyenne pour {a.city ?? 'cette ville'} ·{' '}
        {a.property_type ?? 'ce type'} ({Number(a.baseline_mean).toLocaleString()} XOF).
        {a.severity === 'block'
          ? ' Une révision admin est requise avant publication.'
          : ' Pensez à ajuster pour rester compétitif.'}
      </AlertDescription>
    </Alert>
  );
};
