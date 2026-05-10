import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type RiskCategory = 'auth' | 'booking' | 'payout' | 'listing' | 'identity';
export type RiskDecision = 'allow' | 'challenge' | 'review' | 'block';

export interface RiskResult {
  score: number;
  decision: RiskDecision;
  reasons: string[];
  signal_id?: string;
}

export function useRiskScore() {
  const score = useCallback(async (params: {
    event_type: string;
    event_category: RiskCategory;
    user_id?: string;
    device_fingerprint?: string;
    features?: Record<string, unknown>;
    resource_type?: string;
    resource_id?: string;
  }): Promise<RiskResult> => {
    try {
      const { data, error } = await supabase.functions.invoke('risk-score', { body: params });
      if (error || !data) return { score: 0, decision: 'allow', reasons: ['scorer_unavailable'] };
      return data as RiskResult;
    } catch {
      return { score: 0, decision: 'allow', reasons: ['scorer_unavailable'] };
    }
  }, []);

  return { score };
}
