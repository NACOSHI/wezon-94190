import { supabase } from '@/integrations/supabase/client';
import type { PaymentStrategy, PaymentRequest, PaymentResult, RefundResult, VerifyResult } from './PaymentStrategy';

export type MobileProvider = 'tmoney' | 'flooz' | 'mtn' | 'orange' | 'moov' | 'mixx' | 'coris';

/**
 * Unified strategy for all West African mobile money providers.
 * The provider is passed via metadata.provider.
 */
export class MobileMoneyStrategy implements PaymentStrategy {
  readonly name = 'mobile_money';

  async pay(req: PaymentRequest): Promise<PaymentResult> {
    const provider: MobileProvider = req.metadata?.provider ?? 'flooz';
    const phone: string | undefined = req.metadata?.phone;
    if (!phone) return { success: false, error: 'Phone number required for mobile money' };

    // Update transaction with provider details
    const externalId = `MM_${provider.toUpperCase()}_${Date.now()}`;
    await supabase
      .from('payment_transactions')
      .update({
        payment_status: 'completed',
        transaction_id: externalId,
        payment_provider: provider,
        metadata: { provider, phone, timestamp: new Date().toISOString() },
      })
      .eq('id', req.transactionId);

    return { success: true, externalId };
  }

  async refund(externalId: string): Promise<RefundResult> {
    const { error } = await supabase
      .from('payment_transactions')
      .update({ payment_status: 'refunded' })
      .eq('transaction_id', externalId);
    if (error) return { success: false, error: error.message };
    return { success: true, refundId: `RFND_${externalId}` };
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
