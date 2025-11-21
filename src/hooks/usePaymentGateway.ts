import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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

export const usePaymentGateway = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const processPayment = async (paymentData: PaymentData): Promise<PaymentResult> => {
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create payment transaction record
      const { data: transaction, error: transactionError } = await supabase
        .from('payment_transactions')
        .insert({
          booking_id: paymentData.bookingId,
          user_id: user.id,
          amount: paymentData.amount,
          currency: paymentData.currency,
          payment_method: paymentData.paymentMethod,
          payment_status: 'pending'
        })
        .select()
        .single();

      if (transactionError) throw transactionError;

      // Process payment based on method
      switch (paymentData.paymentMethod) {
        case 'mobile_money':
          return await processMobileMoney(transaction.id, paymentData);
        case 'bank_transfer':
          return await processBankTransfer(transaction.id, paymentData);
        case 'stripe':
          return await processStripe(transaction.id, paymentData);
        case 'cash':
          return await processCashPayment(transaction.id, paymentData);
        default:
          throw new Error('Unsupported payment method');
      }
    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: error.message,
        variant: "destructive",
      });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const processMobileMoney = async (transactionId: string, paymentData: PaymentData): Promise<PaymentResult> => {
    // Simulate mobile money processing
    // In production, integrate with providers like Flooz, T-Money, or MTN Mobile Money
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock successful payment
    const mockTransactionId = `MM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Update transaction status
    await supabase
      .from('payment_transactions')
      .update({
        payment_status: 'completed',
        transaction_id: mockTransactionId,
        gateway_response: {
          provider: paymentData.providerData?.provider || 'Flooz',
          phone: paymentData.providerData?.phone,
          timestamp: new Date().toISOString()
        }
      })
      .eq('id', transactionId);

    toast({
      title: "Payment Successful",
      description: "Your mobile money payment has been processed.",
    });

    return {
      success: true,
      transactionId: mockTransactionId
    };
  };

  const processBankTransfer = async (transactionId: string, paymentData: PaymentData): Promise<PaymentResult> => {
    // Generate bank transfer instructions
    const transferReference = `BT_${Date.now()}_${transactionId.slice(0, 8)}`;
    
    await supabase
      .from('payment_transactions')
      .update({
        payment_status: 'processing',
        transaction_id: transferReference,
        gateway_response: {
          bank_details: {
            account_name: 'WEZON SARL',
            account_number: '1234567890',
            bank_name: 'Ecobank Togo',
            reference: transferReference
          }
        }
      })
      .eq('id', transactionId);

    toast({
      title: "Bank Transfer Instructions",
      description: `Please use reference: ${transferReference}`,
    });

    return {
      success: true,
      transactionId: transferReference
    };
  };

  const processStripe = async (transactionId: string, paymentData: PaymentData): Promise<PaymentResult> => {
    try {
      // Call Stripe integration edge function
      const { data, error } = await supabase.functions.invoke('create-payment-intent', {
        body: {
          amount: paymentData.amount,
          currency: paymentData.currency,
          bookingId: paymentData.bookingId,
          transactionId
        }
      });

      if (error) throw error;

      return {
        success: true,
        redirectUrl: data.payment_url,
        transactionId: data.payment_intent_id
      };
    } catch (error: any) {
      await supabase
        .from('payment_transactions')
        .update({ payment_status: 'failed' })
        .eq('id', transactionId);
      
      throw error;
    }
  };

  const processCashPayment = async (transactionId: string, paymentData: PaymentData): Promise<PaymentResult> => {
    // For cash payments, mark as pending for agent confirmation
    await supabase
      .from('payment_transactions')
      .update({
        payment_status: 'pending',
        transaction_id: `CASH_${Date.now()}`,
        gateway_response: {
          payment_type: 'cash',
          instructions: 'Pay in cash to authorized Wezon agent',
          agent_confirmation_required: true
        }
      })
      .eq('id', transactionId);

    toast({
      title: "Cash Payment",
      description: "Please pay in cash to an authorized Wezon agent.",
    });

    return {
      success: true,
      transactionId: `CASH_${Date.now()}`
    };
  };

  const checkPaymentStatus = async (transactionId: string) => {
    try {
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('*')
        .eq('transaction_id', transactionId)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      toast({
        title: "Error checking payment status",
        description: error.message,
        variant: "destructive",
      });
      return null;
    }
  };

  const refundPayment = async (transactionId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // SECURITY: Verify ownership before allowing refund
      const { data: transaction, error: fetchError } = await supabase
        .from('payment_transactions')
        .select('user_id')
        .eq('transaction_id', transactionId)
        .single();

      if (fetchError || !transaction) {
        throw new Error('Transaction not found');
      }

      // Check if user owns this transaction
      if (transaction.user_id !== user.id) {
        toast({
          title: "Refund Error",
          description: "You can only refund your own transactions",
          variant: "destructive",
        });
        return false;
      }

      const { error } = await supabase
        .from('payment_transactions')
        .update({ payment_status: 'refunded' })
        .eq('transaction_id', transactionId)
        .eq('user_id', user.id); // Double-check ownership

      if (error) throw error;

      toast({
        title: "Refund Processed",
        description: "Your refund has been initiated.",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Refund Error",
        description: error.message,
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    processPayment,
    checkPaymentStatus,
    refundPayment,
    loading
  };
};