/**
 * IdentityService — abstraction over SMS/voice providers.
 * Today: routes through send-sms-notification edge function (mocked).
 * Tomorrow: drop in TwilioProvider or AfricasTalkingProvider; the rest of the app doesn't change.
 */
import { supabase } from '@/integrations/supabase/client';

export type SmsMessageType =
  | 'claim_code'
  | 'booking_confirmation'
  | 'check_in_reminder'
  | 'verification_code'
  | 'general';

export interface SmsRequest {
  phoneNumber: string;
  message: string;
  messageType: SmsMessageType;
}

export interface SmsResult {
  success: boolean;
  externalId?: string;
  provider?: string;
  error?: string;
}

export interface SmsProvider {
  readonly name: string;
  send(req: SmsRequest): Promise<SmsResult>;
}

class EdgeFunctionProvider implements SmsProvider {
  readonly name = 'edge';
  async send(req: SmsRequest): Promise<SmsResult> {
    const { data, error } = await supabase.functions.invoke('send-sms-notification', { body: req });
    if (error) return { success: false, error: error.message, provider: this.name };
    return { success: !!data?.success, externalId: data?.externalId, error: data?.error, provider: this.name };
  }
}

class IdentityServiceImpl {
  private providers: SmsProvider[] = [new EdgeFunctionProvider()];

  registerProvider(p: SmsProvider, prepend = true) {
    this.providers = prepend ? [p, ...this.providers] : [...this.providers, p];
  }

  async sendSms(req: SmsRequest): Promise<SmsResult> {
    let lastErr = 'No provider';
    for (const p of this.providers) {
      try {
        const r = await p.send(req);
        if (r.success) return r;
        lastErr = r.error || lastErr;
      } catch (e: any) {
        lastErr = e.message;
      }
    }
    return { success: false, error: `All providers failed: ${lastErr}` };
  }
}

export const IdentityService = new IdentityServiceImpl();
