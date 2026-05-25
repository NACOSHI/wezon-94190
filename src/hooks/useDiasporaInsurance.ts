import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface InsuranceAddon {
  id: string;
  product_code: 'health_evac' | 'roadside' | 'combo';
  product_name: string;
  partner_name: string;
  price_usd: number;
  price_local: number | null;
  currency: string;
  status: string;
  coverage_start: string | null;
  coverage_end: string | null;
  beneficiary_name: string | null;
}

export const INSURANCE_PRODUCTS = [
  {
    code: 'health_evac' as const,
    name: 'Évacuation médicale d\'urgence',
    description: 'Couverture évacuation médicale d\'urgence pour vos proches',
    price_usd: 5,
    partner: 'AXA Mansard',
    icon: '🚑',
  },
  {
    code: 'roadside' as const,
    name: 'Assistance routière temps réel',
    description: 'Suivi temps réel + dépannage 24/7 pendant le transfert',
    price_usd: 5,
    partner: 'Sanlam',
    icon: '🛣️',
  },
  {
    code: 'combo' as const,
    name: 'Peace of Mind Combo',
    description: 'Évacuation médicale + assistance routière',
    price_usd: 8,
    partner: 'AXA Mansard',
    icon: '🛡️',
  },
];

export const useDiasporaInsurance = () => {
  const { toast } = useToast();
  const [addons, setAddons] = useState<InsuranceAddon[]>([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('diaspora_insurance_addons')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setAddons((data || []) as any);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const addInsurance = async (
    productCode: 'health_evac' | 'roadside' | 'combo',
    options: {
      diasporaBookingId?: string;
      transferId?: string;
      beneficiaryName?: string;
      beneficiaryPhone?: string;
      coverageDays?: number;
    } = {}
  ) => {
    setLoading(true);
    try {
      const product = INSURANCE_PRODUCTS.find(p => p.code === productCode);
      if (!product) throw new Error('Produit non trouvé');

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Connexion requise');

      const coverageStart = new Date();
      const coverageEnd = new Date();
      coverageEnd.setDate(coverageEnd.getDate() + (options.coverageDays || 14));

      const { data, error } = await supabase
        .from('diaspora_insurance_addons')
        .insert({
          user_id: user.id,
          diaspora_booking_id: options.diasporaBookingId,
          transfer_id: options.transferId,
          product_code: productCode,
          product_name: product.name,
          partner_name: product.partner,
          price_usd: product.price_usd,
          price_local: product.price_usd * 610,
          currency: 'USD',
          status: 'active',
          coverage_start: coverageStart.toISOString(),
          coverage_end: coverageEnd.toISOString(),
          beneficiary_name: options.beneficiaryName,
          beneficiary_phone: options.beneficiaryPhone,
        })
        .select()
        .single();

      if (error) throw error;
      toast({
        title: '🛡️ Assurance ajoutée',
        description: `${product.name} — protégé par ${product.partner}`,
      });
      await fetch();
      return data;
    } catch (e: any) {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' });
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { addons, loading, addInsurance, refresh: fetch };
};
