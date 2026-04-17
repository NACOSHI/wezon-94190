import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { getPaymentStrategy, type StrategyKey } from '@/services/payments';

interface PaymentData {
  amount: number;
  currency: string;
  bookingId: string;
  paymentMethod: 'mobile_money' | 'bank_transfer' | 'cash' | 'stripe';
  providerData?: any;
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
  redirectUrl?: string;
}

const STRATEGY_MAP: Record<PaymentData['paymentMethod'], StrategyKey | null> = {
  stripe: 'stripe',
  mobile_money: 'mobile_money',
  cash: 'cash',
  bank_transfer: null, // handled inline below — no external strategy yet
};

export const usePaymentGateway = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const processPayment = async (paymentData: PaymentData): Promise<PaymentResult> => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: transaction, error: txError } = await supabase
        .from('payment_transactions')
        .insert({
          booking_id: paymentData.bookingId,
          user_id: user.id,
          amount: paymentData.amount,
          currency: paymentData.currency,
          payment_method: paymentData.paymentMethod,
          payment_status: 'pending',
        })
        .select()
        .single();
      if (txError) throw txError;

      const strategyKey = STRATEGY_MAP[paymentData.paymentMethod];

      if (strategyKey) {
        const strategy = getPaymentStrategy(strategyKey);
        const result = await strategy.pay({
          amount: paymentData.amount,
          currency: paymentData.currency,
          bookingId: paymentData.bookingId,
          transactionId: transaction.id,
          metadata: paymentData.providerData,
        });
        if (!result.success) {
          await supabase.from('payment_transactions').update({ payment_status: 'failed' }).eq('id', transaction.id);
          throw new Error(result.error || 'Payment failed');
        }
        toast({ title: 'Payment processed', description: `Via ${strategy.name}` });
        return { success: true, transactionId: result.externalId, redirectUrl: result.redirectUrl };
      }

      // Bank transfer (legacy inline path)
      const transferReference = `BT_${Date.now()}_${transaction.id.slice(0, 8)}`;
      await supabase
        .from('payment_transactions')
        .update({
          payment_status: 'pending',
          transaction_id: transferReference,
          payment_provider: 'bank_transfer',
          metadata: {
            bank_details: {
              account_name: 'WEZON SARL',
              account_number: '1234567890',
              bank_name: 'Ecobank Togo',
              reference: transferReference,
            },
          },
        })
        .eq('id', transaction.id);
      toast({ title: 'Bank Transfer Instructions', description: `Reference: ${transferReference}` });
      return { success: true, transactionId: transferReference };
    } catch (error: any) {
      toast({ title: 'Payment Error', description: error.message, variant: 'destructive' });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async (transactionId: string) => {
    const { data, error } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('transaction_id', transactionId)
      .maybeSingle();
    if (error) {
      toast({ title: 'Error checking payment', description: error.message, variant: 'destructive' });
      return null;
    }
    return data;
  };

  const refundPayment = async (transactionId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: tx, error: fetchError } = await supabase
        .from('payment_transactions')
        .select('user_id,payment_method')
        .eq('transaction_id', transactionId)
        .single();
      if (fetchError || !tx) throw new Error('Transaction not found');
      if (tx.user_id !== user.id) {
        toast({ title: 'Refund Error', description: 'You can only refund your own transactions', variant: 'destructive' });
        return false;
      }

      const strategyKey = STRATEGY_MAP[tx.payment_method as PaymentData['paymentMethod']];
      if (strategyKey) {
        const result = await getPaymentStrategy(strategyKey).refund(transactionId);
        if (!result.success) throw new Error(result.error);
      } else {
        await supabase.from('payment_transactions').update({ payment_status: 'refunded' }).eq('transaction_id', transactionId);
      }

      toast({ title: 'Refund Processed', description: 'Your refund has been initiated.' });
      return true;
    } catch (error: any) {
      toast({ title: 'Refund Error', description: error.message, variant: 'destructive' });
      return false;
    }
  };

  return { processPayment, checkPaymentStatus, refundPayment, loading };
};
