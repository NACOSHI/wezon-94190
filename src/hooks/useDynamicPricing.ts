import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface NightlyPrice {
  date: string;
  price: number;
  factors: string[];
}

interface PriceBreakdown {
  basePrice: number;
  calculatedPrice: number;
  nightlyPrices: NightlyPrice[];
  totalPrice: number;
  savings: number;
  factors: {
    seasonal: number;
    weekend: number;
    demand: number;
    events: number;
    lastMinute: number;
    advanceBooking: number;
  };
  appliedEvents: Array<{
    name: string;
    multiplier: number;
  }>;
}

interface UseDynamicPricingOptions {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export const useDynamicPricing = () => {
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const calculatePrice = useCallback(async (options: UseDynamicPricingOptions) => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('calculate-dynamic-price', {
        body: options,
      });

      if (fnError) {
        throw new Error(fnError.message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setPriceBreakdown(data);
      return data as PriceBreakdown;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to calculate price';
      setError(message);
      toast({
        title: 'Pricing Error',
        description: message,
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const clearPrice = useCallback(() => {
    setPriceBreakdown(null);
    setError(null);
  }, []);

  return {
    priceBreakdown,
    isLoading,
    error,
    calculatePrice,
    clearPrice,
  };
};
