import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const makeToken = () => {
  const a = 'abcdefghijkmnopqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 12; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
};

export interface Referral {
  id: string;
  share_token: string;
  beneficiary_name: string | null;
  beneficiary_phone: string | null;
  shares_count: number;
  signups_attributed: number;
  invite_sent_at: string | null;
  created_at: string;
}

export interface ThankYouMessage {
  id: string;
  referral_id: string;
  media_type: 'video' | 'text' | 'voice' | 'photo';
  media_url: string | null;
  message_text: string | null;
  sender_name: string | null;
  created_at: string;
}

export const useDiasporaReferral = () => {
  const { toast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [messages, setMessages] = useState<ThankYouMessage[]>([]);

  const refresh = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: refs } = await supabase
      .from('diaspora_referrals')
      .select('*')
      .eq('referrer_user_id', user.id)
      .order('created_at', { ascending: false });
    setReferrals((refs || []) as any);

    const ids = (refs || []).map((r: any) => r.id);
    if (ids.length) {
      const { data: msgs } = await supabase
        .from('diaspora_thank_you_messages')
        .select('*')
        .in('referral_id', ids)
        .order('created_at', { ascending: false });
      setMessages((msgs || []) as any);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const createReferral = async (params: {
    giftClaimId?: string;
    beneficiaryName?: string;
    beneficiaryPhone?: string;
  }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Connexion requise');

    const token = makeToken();
    const { data, error } = await supabase
      .from('diaspora_referrals')
      .insert({
        referrer_user_id: user.id,
        gift_claim_id: params.giftClaimId,
        beneficiary_name: params.beneficiaryName,
        beneficiary_phone: params.beneficiaryPhone,
        share_token: token,
        invite_sent_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) throw error;

    // Fire-and-forget: send WhatsApp/SMS via edge function
    supabase.functions.invoke('diaspora-referral-trigger', {
      body: { referral_id: data.id, beneficiary_phone: params.beneficiaryPhone, referrer_name: user.email },
    }).catch(() => {});

    toast({ title: '🎁 Invitation envoyée', description: 'Votre proche recevra un lien pour vous remercier.' });
    await refresh();
    return data;
  };

  const incrementShare = async (referralId: string) => {
    const ref = referrals.find(r => r.id === referralId);
    if (!ref) return;
    await supabase
      .from('diaspora_referrals')
      .update({
        shares_count: ref.shares_count + 1,
        first_shared_at: ref.shares_count === 0 ? new Date().toISOString() : undefined,
      })
      .eq('id', referralId);
    await refresh();
  };

  return { referrals, messages, createReferral, incrementShare, refresh };
};
