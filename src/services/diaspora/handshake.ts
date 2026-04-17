/**
 * Diaspora Two-User Handshake
 * Phase 1 — Payer creates a Gift booking + claim code (Stripe escrow / authorize-only).
 * Phase 2 — IdentityService delivers code to beneficiary via SMS/WhatsApp.
 * Phase 3 — Beneficiary claims + checks in; host payout is released.
 */
import { supabase } from '@/integrations/supabase/client';
import { IdentityService } from '@/services/identity/IdentityService';

const generateCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `WZN-${s.slice(0, 4)}-${s.slice(4)}`;
};

export interface CreateGiftParams {
  diasporaBookingId: string;
  beneficiaryPhone: string;
  beneficiaryName?: string;
  giftMessage?: string;
}

export async function createGiftClaim(params: CreateGiftParams) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const claim_code = generateCode();
  const { data, error } = await supabase
    .from('diaspora_claim_codes')
    .insert({
      diaspora_booking_id: params.diasporaBookingId,
      booker_id: user.id,
      beneficiary_phone: params.beneficiaryPhone,
      beneficiary_name: params.beneficiaryName,
      claim_code,
      status: 'pending',
      metadata: { gift_message: params.giftMessage },
    })
    .select()
    .single();
  if (error) throw error;

  const message = `🎁 ${params.beneficiaryName ? params.beneficiaryName + ', ' : ''}You have a Wezon stay gifted to you! Your claim code: ${claim_code}. Show it at check-in. Valid 30 days.`;
  const sms = await IdentityService.sendSms({
    phoneNumber: params.beneficiaryPhone,
    message,
    messageType: 'claim_code',
  });

  if (sms.success) {
    await supabase.from('diaspora_claim_codes').update({ status: 'delivered' }).eq('id', data.id);
  }

  return { claim: data, smsSent: sms.success };
}

export async function claimByCode(code: string) {
  const { data, error } = await supabase
    .from('diaspora_claim_codes')
    .update({ status: 'claimed', claimed_at: new Date().toISOString() })
    .eq('claim_code', code)
    .eq('status', 'delivered')
    .gt('expires_at', new Date().toISOString())
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function markCheckedIn(claimId: string) {
  // This is the trigger to release host payout.
  const { error } = await supabase
    .from('diaspora_claim_codes')
    .update({
      status: 'checked_in',
      checked_in_at: new Date().toISOString(),
      payout_released_at: new Date().toISOString(),
    })
    .eq('id', claimId);
  if (error) throw error;
  // TODO: invoke payout edge function once Stripe manual capture / Mobile Money payout is wired.
}
