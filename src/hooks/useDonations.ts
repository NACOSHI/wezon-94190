import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface DonationCampaign {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  target_amount: number;
  current_amount: number;
  currency: string;
  category: string;
  cover_image: string | null;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  is_verified: boolean;
  beneficiary_name: string | null;
  beneficiary_phone: string | null;
  beneficiary_location: string | null;
  donor_count: number;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  campaign_id: string;
  donor_id: string | null;
  donor_name: string | null;
  donor_email: string | null;
  donor_phone: string | null;
  amount: number;
  currency: string;
  payment_method: string;
  payment_status: string;
  transaction_id: string | null;
  message: string | null;
  is_anonymous: boolean;
  is_recurring: boolean;
  recurring_frequency: string | null;
  created_at: string;
}

export interface CreateCampaignData {
  title: string;
  description?: string;
  target_amount: number;
  currency?: string;
  category?: string;
  cover_image?: string;
  end_date?: string;
  beneficiary_name?: string;
  beneficiary_phone?: string;
  beneficiary_location?: string;
}

export interface CreateDonationData {
  campaign_id: string;
  amount: number;
  payment_method: string;
  donor_name?: string;
  donor_email?: string;
  donor_phone?: string;
  message?: string;
  is_anonymous?: boolean;
  is_recurring?: boolean;
  recurring_frequency?: string;
}

// Safe column list — excludes `beneficiary_phone` which is now column-level locked.
// Use rpc('get_campaign_beneficiary_phone', { p_campaign_id }) to fetch it for owners/admins.
const CAMPAIGN_SAFE_COLUMNS =
  'id,creator_id,title,description,target_amount,current_amount,currency,category,cover_image,start_date,end_date,is_active,is_verified,beneficiary_name,beneficiary_location,donor_count,created_at,updated_at';

export const useDonations = () => {
  const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
  const [myCampaigns, setMyCampaigns] = useState<DonationCampaign[]>([]);
  const [myDonations, setMyDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchCampaigns = async (category?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('donation_campaigns')
        .select(CAMPAIGN_SAFE_COLUMNS)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (category && category !== 'all') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;
      if (error) throw error;
      setCampaigns((data ?? []) as unknown as DonationCampaign[]);
    } catch (error: any) {
      toast({
        title: 'Error fetching campaigns',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyCampaigns = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('donation_campaigns')
        .select(CAMPAIGN_SAFE_COLUMNS)
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyCampaigns((data ?? []) as unknown as DonationCampaign[]);
    } catch (error: any) {
      console.error('Error fetching my campaigns:', error);
    }
  };

  const fetchMyDonations = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('donations')
        .select('*')
        .eq('donor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyDonations(data as Donation[] || []);
    } catch (error: any) {
      console.error('Error fetching my donations:', error);
    }
  };

  const getCampaignBeneficiaryPhone = async (campaignId: string): Promise<string | null> => {
    const { data, error } = await supabase.rpc('get_campaign_beneficiary_phone', {
      p_campaign_id: campaignId,
    });
    if (error) {
      console.error('Failed to fetch beneficiary phone:', error);
      return null;
    }
    return (data as string | null) ?? null;
  };

  const createCampaign = async (campaignData: CreateCampaignData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('You must be logged in to create a campaign');

      const { data, error } = await supabase
        .from('donation_campaigns')
        .insert({
          creator_id: user.id,
          ...campaignData,
        })
        .select(CAMPAIGN_SAFE_COLUMNS)
        .single();

      if (error) throw error;

      toast({
        title: 'Campaign created!',
        description: 'Your fundraising campaign is now live.',
      });

      await fetchMyCampaigns();
      return data;
    } catch (error: any) {
      toast({
        title: 'Error creating campaign',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    }
  };

  const makeDonation = async (donationData: CreateDonationData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from('donations')
        .insert({
          ...donationData,
          donor_id: user?.id || null,
          currency: 'XOF',
          payment_status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      // Simulate payment processing (in production, integrate with payment gateway)
      const { error: updateError } = await supabase
        .from('donations')
        .update({ payment_status: 'completed' })
        .eq('id', data.id);

      if (updateError) throw updateError;

      toast({
        title: 'Donation successful!',
        description: 'Thank you for your generous contribution.',
      });

      await fetchCampaigns();
      return data;
    } catch (error: any) {
      toast({
        title: 'Donation failed',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    }
  };

  const getCampaignProgress = (campaign: DonationCampaign) => {
    if (campaign.target_amount === 0) return 100;
    return Math.min(100, (campaign.current_amount / campaign.target_amount) * 100);
  };

  const formatAmount = (amount: number, currency: string = 'XOF') => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount) + ' ' + currency;
  };

  useEffect(() => {
    fetchCampaigns();
    fetchMyCampaigns();
    fetchMyDonations();
  }, []);

  return {
    campaigns,
    myCampaigns,
    myDonations,
    loading,
    fetchCampaigns,
    fetchMyCampaigns,
    fetchMyDonations,
    createCampaign,
    getCampaignBeneficiaryPhone,
    makeDonation,
    getCampaignProgress,
    formatAmount,
  };
};
