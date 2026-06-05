import { supabase } from '@/integrations/supabase/client';
import type { PaymentStrategy, PaymentRequest, PaymentResult, RefundResult, VerifyResult } from './PaymentStrategy';

/**
 * JIM Pay strategy.
 * Wraps the JIM checkout API via the `jim-payment` edge function.
 * Required secrets (server-side): JIM_API_KEY, JIM_MERCHANT_ID, JIM_WEBHOOK_SECRET.
 */
export class JimStrategy implements PaymentStrategy {
  readonly name = 'jim';

  async pay(req: PaymentRequest): Promise<PaymentResult> {
    const { data, error } = await supabase.functions.invoke('jim-payment', {
      body: {
        action: 'create',
        amount: req.amount,
        currency: req.currency,
        bookingId: req.bookingId,
        transactionId: req.transactionId,
        phone: req.metadata?.phone,
        metadata: req.metadata,
      },
    });
    if (error) return { success: false, error: error.message };
    if (!data?.success) return { success: false, error: data?.error || 'JIM payment failed' };

    await supabase
      .from('payment_transactions')
      .update({
        transaction_id: data.externalId,
        payment_provider: 'jim',
        payment_status: data.status === 'completed' ? 'completed' : 'pending',
        metadata: { ...(req.metadata || {}), jim: data.raw },
      })
      .eq('id', req.transactionId);

    return {
      success: true,
      externalId: data.externalId,
      redirectUrl: data.redirectUrl,
      raw: data.raw,
    };
  }

  async refund(externalId: string, amount?: number): Promise<RefundResult> {
    const { data, error } = await supabase.functions.invoke('jim-payment', {
      body: { action: 'refund', externalId, amount },
    });
    if (error) return { success: false, error: error.message };
    if (!data?.success) return { success: false, error: data?.error || 'JIM refund failed' };

    await supabase
      .from('payment_transactions')
      .update({ payment_status: 'refunded' })
      .eq('transaction_id', externalId);

    return { success: true, refundId: data.refundId };
  }

  async verify(externalId: string): Promise<VerifyResult> {
    const { data, error } = await supabase.functions.invoke('jim-payment', {
      body: { action: 'verify', externalId },
    });
    if (error || !data) {
      const { data: tx } = await supabase
        .from('payment_transactions')
        .select('payment_status')
        .eq('transaction_id', externalId)
        .maybeSingle();
      return { status: (tx?.payment_status as any) || 'unknown' };
    }
    return { status: data.status || 'unknown', raw: data.raw };
  }
}
