import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface FamilyContact {
  id: string;
  name: string;
  phone_number: string;
  relationship: string;
  preferred_language: string;
  is_primary: boolean;
  can_receive_sms: boolean;
  country: string | null;
}

export interface DiasporaBooking {
  id: string;
  booking_id: string | null;
  booker_country: string;
  booker_currency: string;
  local_currency: string;
  exchange_rate: number;
  amount_paid_international: number;
  amount_local: number;
  is_gift_booking: boolean;
  gift_message: string | null;
  gift_occasion: string | null;
  agent_escort_requested: boolean;
  agent_escort_confirmed: boolean;
}

// Currency configurations for diaspora countries
export const DIASPORA_CURRENCIES = {
  // Europe
  FR: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'fr-FR' },
  DE: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'de-DE' },
  IT: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'it-IT' },
  ES: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'es-ES' },
  BE: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'fr-BE' },
  NL: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'nl-NL' },
  PT: { code: 'EUR', symbol: '€', name: 'Euro', locale: 'pt-PT' },
  // UK
  GB: { code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB' },
  // North America
  US: { code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US' },
  CA: { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA' },
  // Switzerland
  CH: { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', locale: 'fr-CH' },
};

// West African currencies (destination)
export const LOCAL_CURRENCIES = {
  TG: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-TG' },
  BJ: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-BJ' },
  BF: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-BF' },
  SN: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-SN' },
  CI: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-CI' },
  ML: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-ML' },
  NE: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-NE' },
  GW: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'pt-GW' },
  GH: { code: 'GHS', symbol: 'GH₵', name: 'Ghana Cedi', locale: 'en-GH' },
  NG: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG' },
};

// Approximate exchange rates (would be fetched from API in production)
const EXCHANGE_RATES: Record<string, number> = {
  'EUR_XOF': 655.957,
  'EUR_GHS': 14.5,
  'EUR_NGN': 1650,
  'USD_XOF': 610,
  'USD_GHS': 13.5,
  'USD_NGN': 1550,
  'GBP_XOF': 780,
  'GBP_GHS': 17.2,
  'GBP_NGN': 1950,
  'CAD_XOF': 450,
  'CAD_GHS': 10,
  'CAD_NGN': 1150,
  'CHF_XOF': 700,
  'CHF_GHS': 15.5,
  'CHF_NGN': 1750,
};

export const useDiasporaMode = () => {
  const { toast } = useToast();
  const [isDiasporaMode, setIsDiasporaMode] = useState(false);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [familyContacts, setFamilyContacts] = useState<FamilyContact[]>([]);
  const [loading, setLoading] = useState(false);

  // Detect if user is in diaspora (outside West Africa)
  useEffect(() => {
    const detectLocation = async () => {
      try {
        // Try to get country from browser timezone or IP geolocation
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        
        // Map timezones to countries (simplified)
        const timezoneCountryMap: Record<string, string> = {
          'Europe/Paris': 'FR',
          'Europe/London': 'GB',
          'America/New_York': 'US',
          'America/Los_Angeles': 'US',
          'America/Chicago': 'US',
          'America/Toronto': 'CA',
          'America/Vancouver': 'CA',
          'Europe/Berlin': 'DE',
          'Europe/Brussels': 'BE',
          'Europe/Amsterdam': 'NL',
          'Europe/Rome': 'IT',
          'Europe/Madrid': 'ES',
          'Europe/Lisbon': 'PT',
          'Europe/Zurich': 'CH',
        };

        const detectedCountry = timezoneCountryMap[timezone];
        
        if (detectedCountry && DIASPORA_CURRENCIES[detectedCountry as keyof typeof DIASPORA_CURRENCIES]) {
          setUserCountry(detectedCountry);
          setIsDiasporaMode(true);
        }
      } catch (error) {
        console.log('Could not detect location:', error);
      }
    };

    detectLocation();
  }, []);

  // Fetch family contacts
  const fetchFamilyContacts = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('family_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      setFamilyContacts(data || []);
    } catch (error) {
      console.error('Error fetching family contacts:', error);
    }
  }, []);

  useEffect(() => {
    fetchFamilyContacts();
  }, [fetchFamilyContacts]);

  // Add family contact
  const addFamilyContact = async (contact: Omit<FamilyContact, 'id'>) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('family_contacts')
        .insert({
          user_id: user.id,
          ...contact
        });

      if (error) throw error;

      toast({
        title: "Contact ajouté ✅",
        description: `${contact.name} recevra les SMS de confirmation`,
      });

      await fetchFamilyContacts();
    } catch (error) {
      console.error('Error adding family contact:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le contact",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Remove family contact
  const removeFamilyContact = async (contactId: string) => {
    try {
      const { error } = await supabase
        .from('family_contacts')
        .delete()
        .eq('id', contactId);

      if (error) throw error;

      toast({
        title: "Contact supprimé",
      });

      await fetchFamilyContacts();
    } catch (error) {
      console.error('Error removing family contact:', error);
    }
  };

  // Convert price between currencies
  const convertPrice = (
    amount: number, 
    fromCurrency: string, 
    toCurrency: string
  ): { converted: number; rate: number } => {
    const rateKey = `${fromCurrency}_${toCurrency}`;
    const rate = EXCHANGE_RATES[rateKey] || 1;
    return {
      converted: Math.round(amount * rate),
      rate
    };
  };

  // Format price in diaspora currency
  const formatDiasporaPrice = (amount: number): string => {
    if (!userCountry) return amount.toLocaleString();
    
    const currency = DIASPORA_CURRENCIES[userCountry as keyof typeof DIASPORA_CURRENCIES];
    if (!currency) return amount.toLocaleString();

    return new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Create diaspora booking
  const createDiasporaBooking = async (
    bookingId: string | null,
    amountLocal: number,
    options: {
      isGift?: boolean;
      giftMessage?: string;
      giftOccasion?: string;
      agentEscort?: boolean;
    } = {}
  ) => {
    if (!userCountry) return null;

    const currency = DIASPORA_CURRENCIES[userCountry as keyof typeof DIASPORA_CURRENCIES];
    if (!currency) return null;

    const { converted, rate } = convertPrice(amountLocal, 'XOF', currency.code);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('diaspora_bookings')
        .insert({
          booking_id: bookingId,
          booker_id: user.id,
          booker_country: userCountry,
          booker_currency: currency.code,
          local_currency: 'XOF',
          exchange_rate: rate,
          amount_paid_international: converted,
          amount_local: amountLocal,
          is_gift_booking: options.isGift || false,
          gift_message: options.giftMessage,
          gift_occasion: options.giftOccasion,
          agent_escort_requested: options.agentEscort || false,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating diaspora booking:', error);
      return null;
    }
  };

  // Get dual price display
  const getDualPriceDisplay = (localAmount: number) => {
    if (!userCountry || !isDiasporaMode) {
      return {
        primary: `${localAmount.toLocaleString()} FCFA`,
        secondary: null,
        rate: null
      };
    }

    const currency = DIASPORA_CURRENCIES[userCountry as keyof typeof DIASPORA_CURRENCIES];
    if (!currency) {
      return {
        primary: `${localAmount.toLocaleString()} FCFA`,
        secondary: null,
        rate: null
      };
    }

    const { converted, rate } = convertPrice(localAmount, 'XOF', currency.code);
    
    return {
      primary: formatDiasporaPrice(converted),
      secondary: `${localAmount.toLocaleString()} FCFA`,
      rate: `1 ${currency.code} = ${rate.toFixed(2)} FCFA`
    };
  };

  return {
    isDiasporaMode,
    userCountry,
    familyContacts,
    loading,
    setIsDiasporaMode,
    addFamilyContact,
    removeFamilyContact,
    convertPrice,
    formatDiasporaPrice,
    createDiasporaBooking,
    getDualPriceDisplay,
    DIASPORA_CURRENCIES,
    LOCAL_CURRENCIES,
  };
};
