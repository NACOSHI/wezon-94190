import { supabase } from '@/integrations/supabase/client';
import type { PaymentStrategy, PaymentRequest, PaymentResult, RefundResult, VerifyResult } from './PaymentStrategy';

export class CashStrategy implements PaymentStrategy {
  readonly name = 'cash';

  async pay(req: PaymentRequest): Promise<PaymentResult> {
    const externalId = `CASH_${Date.now()}`;
    await supabase
      .from('payment_transactions')
      .update({
        payment_status: 'pending',
        transaction_id: externalId,
        payment_provider: 'cash',
        metadata: { agent_confirmation_required: true },
      })
      .eq('id', req.transactionId);
    return { success: true, externalId };
  }

  async refund(externalId: string): Promise<RefundResult> {
    const { error } = await supabase
      .from('payment_transactions')
      .update({ payment_status: 'refunded' })
      .eq('transaction_id', externalId);
    return error ? { success: false, error: error.message } : { success: true, refundId: `RFND_${externalId}` };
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
