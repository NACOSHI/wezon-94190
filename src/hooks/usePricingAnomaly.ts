import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PricingAlert {
  id: string;
  property_id: string;
  current_price: number;
  baseline_mean: number;
  baseline_stddev: number;
  z_score: number;
  severity: 'info' | 'warn' | 'block';
  status: string;
  city: string | null;
  property_type: string | null;
  created_at: string;
}

export function usePricingAlertsForProperty(propertyId?: string) {
  const [alerts, setAlerts] = useState<PricingAlert[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!propertyId) return;
    let cancelled = false;
    setLoading(true);
    supabase
      .from('pricing_alerts')
      .select('*')
      .eq('property_id', propertyId)
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!cancelled) {
          setAlerts((data ?? []) as PricingAlert[]);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [propertyId]);

  return { alerts, loading };
}

export async function checkPropertyPricing(propertyId: string) {
  const { data, error } = await supabase.functions.invoke('pricing-anomaly', {
    body: { property_id: propertyId },
  });
  if (error) throw error;
  return data as { checked: number; alerts: number };
}
