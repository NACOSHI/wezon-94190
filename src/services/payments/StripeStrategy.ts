import { supabase } from '@/integrations/supabase/client';
import type { PaymentStrategy, PaymentRequest, PaymentResult, RefundResult, VerifyResult } from './PaymentStrategy';

export class StripeStrategy implements PaymentStrategy {
  readonly name = 'stripe';

  async pay(req: PaymentRequest): Promise<PaymentResult> {
    const { data, error } = await supabase.functions.invoke('create-payment-intent', {
      body: {
        amount: req.amount,
        currency: req.currency,
        bookingId: req.bookingId,
        transactionId: req.transactionId,
      },
    });
    if (error) return { success: false, error: error.message };
    return {
      success: true,
      externalId: data?.payment_intent_id,
      redirectUrl: data?.payment_url,
      raw: data,
    };
  }

  async refund(externalId: string): Promise<RefundResult> {
    const { data, error } = await supabase.functions.invoke('refund-payment', {
      body: { provider: 'stripe', externalId },
    });
    if (error) return { success: false, error: error.message };
    return { success: true, refundId: data?.refundId };
  }

  async verify(externalId: string): Promise<VerifyResult> {
    const { data } = await supabase
      .from('payment_transactions')
      .select('payment_status')
      .eq('transaction_id', externalId)
      .maybeSingle();
    return { status: (data?.payment_status as any) || 'unknown' };
  }
}
