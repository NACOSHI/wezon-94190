import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { getPaymentStrategy, type StrategyKey } from '@/services/payments';

/**
 * Payment data interface for processing transactions
 * @interface PaymentData
 * @property {number} amount - Amount to charge in smallest currency unit
 * @property {string} currency - ISO 4217 currency code (e.g., 'USD', 'XOF')
 * @property {string} bookingId - Reference to the booking being paid for
 * @property {'mobile_money' | 'bank_transfer' | 'cash' | 'stripe'} paymentMethod - Selected payment method
 * @property {any} [providerData] - Additional provider-specific data
 */
interface PaymentData {
  amount: number;
  currency: string;
  bookingId: string;
  paymentMethod: 'mobile_money' | 'bank_transfer' | 'cash' | 'stripe' | 'jim';
  providerData?: any;
}

/**
 * Payment result interface returned after processing
 * @interface PaymentResult
 * @property {boolean} success - Whether the payment was successful
 * @property {string} [transactionId] - ID of the transaction if successful
 * @property {string} [error] - Error message if payment failed
 * @property {string} [redirectUrl] - URL to redirect user to (for external payment processors)
 */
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
  jim: 'jim',
  bank_transfer: null, // handled inline below — no external strategy yet
};

/**
 * usePaymentGateway Hook
 * 
 * Manages payment processing with support for multiple payment methods:
 * - Stripe (credit/debit cards)
 * - Mobile Money (Orange Money, MTN Money, Moov Money)
 * - Cash payments (in-person)
 * - Bank transfers
 * 
 * Handles transaction creation, validation, and status updates.
 * Integrates with Supabase for persistence and audit trail.
 * 
 * @returns {Object} Payment gateway utilities
 * @returns {Function} processPayment - Process a payment with given data
 * @returns {boolean} loading - Loading state during payment processing
 * 
 * @example
 * ```tsx
 * const { processPayment, loading } = usePaymentGateway();
 * 
 * const result = await processPayment({
 *   amount: 50000,
 *   currency: 'XOF',
 *   bookingId: 'booking-123',
 *   paymentMethod: 'mobile_money',
 *   providerData: { phoneNumber: '+228XXXXXXXX' }
 * });
 * 
 * if (result.success) {
 *   console.log('Payment completed:', result.transactionId);
 * }
 * ```
 */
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
