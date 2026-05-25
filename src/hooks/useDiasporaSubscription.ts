import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface DiasporaPlan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_eur: number;
  price_xof: number;
  features: string[];
  inspections_per_year: number;
}

export interface DiasporaSubscription {
  id: string;
  plan_code: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  current_period_end: string | null;
  inspections_used_this_year: number;
  cancel_at_period_end: boolean;
}

export const useDiasporaSubscription = () => {
  const [plans, setPlans] = useState<DiasporaPlan[]>([]);
  const [subscription, setSubscription] = useState<DiasporaSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const { data: plansData } = await supabase
        .from('diaspora_subscription_plans')
        .select('*')
        .eq('is_active', true)
        .order('price_eur');
      setPlans((plansData || []) as any);

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: subData } = await supabase
          .from('diaspora_subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .in('status', ['active', 'trialing', 'past_due'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        setSubscription((subData as any) || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const subscribe = async (planCode: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const plan = plans.find(p => p.code === planCode);
    if (!plan) throw new Error('Plan not found');

    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { data, error } = await supabase
      .from('diaspora_subscriptions')
      .insert({
        user_id: user.id,
        plan_code: planCode,
        status: plan.price_eur === 0 ? 'active' : 'trialing',
        current_period_end: periodEnd.toISOString(),
      })
      .select()
      .single();
    if (error) throw error;
    setSubscription(data as any);
    return data;
  };

  const cancel = async () => {
    if (!subscription) return;
    const { error } = await supabase
      .from('diaspora_subscriptions')
      .update({ cancel_at_period_end: true })
      .eq('id', subscription.id);
    if (error) throw error;
    await fetchAll();
  };

  const isPremium = subscription?.plan_code === 'premium' && subscription.status === 'active';
  const currentPlan = plans.find(p => p.code === (subscription?.plan_code || 'basic'));
  const inspectionsRemaining = Math.max(
    0,
    (currentPlan?.inspections_per_year || 0) - (subscription?.inspections_used_this_year || 0)
  );

  return { plans, subscription, currentPlan, isPremium, inspectionsRemaining, loading, subscribe, cancel, refresh: fetchAll };
};
