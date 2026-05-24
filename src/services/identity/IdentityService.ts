/**
 * IdentityService — abstraction over SMS/voice providers.
 * 
 * Provides a flexible, provider-agnostic interface for sending SMS notifications.
 * Implements a chain-of-responsibility pattern to try multiple providers in sequence.
 * 
 * Current implementation:
 * - Edge Functions provider (Supabase): Routes through send-sms-notification function
 * 
 * Future providers can be plugged in without changing the API:
 * - TwilioProvider
 * - AfricasTalkingProvider
 * - OrangeAPIProvider
 * - AWS SNSProvider
 * 
 * @example
 * ```tsx
 * // Send verification code
 * const result = await IdentityService.sendSms({
 *   phoneNumber: '+228XXXXXXXX',
 *   message: 'Your verification code is: 123456',
 *   messageType: 'verification_code'
 * });
 * 
 * if (result.success) {
 *   console.log('SMS sent:', result.externalId);
 * } else {
 *   console.error('SMS failed:', result.error);
 * }
 * ```
 */
import { supabase } from '@/integrations/supabase/client';

/**
 * SMS message type categories for tracking and routing
 * @typedef {('claim_code' | 'booking_confirmation' | 'check_in_reminder' | 'verification_code' | 'general')} SmsMessageType
 */
export type SmsMessageType =
  | 'claim_code'
  | 'booking_confirmation'
  | 'check_in_reminder'
  | 'verification_code'
  | 'general';

/**
 * SMS request interface
 * @interface SmsRequest
 * @property {string} phoneNumber - International format phone number (e.g., +228XXXXXXXX)
 * @property {string} message - SMS message body (max 160 characters recommended)
 * @property {SmsMessageType} messageType - Category for tracking and analytics
 */
export interface SmsRequest {
  phoneNumber: string;
  message: string;
  messageType: SmsMessageType;
}

/**
 * SMS result interface returned by providers
 * @interface SmsResult
 * @property {boolean} success - Whether the SMS was sent successfully
 * @property {string} [externalId] - Provider's transaction ID for tracking
 * @property {string} [provider] - Name of the provider that handled the request
 * @property {string} [error] - Error message if the send failed
 */
export interface SmsResult {
  success: boolean;
  externalId?: string;
  provider?: string;
  error?: string;
}

/**
 * SMS Provider interface for implementing new providers
 * @interface SmsProvider
 * @property {string} name - Provider identifier (e.g., 'twilio', 'africas-talking')
 * @property {Function} send - Sends SMS and returns result
 */
export interface SmsProvider {
  readonly name: string;
  send(req: SmsRequest): Promise<SmsResult>;
}

/**
 * Supabase Edge Functions SMS provider
 * Routes SMS requests through the send-sms-notification edge function
 * @class EdgeFunctionProvider
 * @implements {SmsProvider}
 */
class EdgeFunctionProvider implements SmsProvider {
  readonly name = 'edge';
  
  /**
   * Send SMS via Supabase Edge Functions
   * @param {SmsRequest} req - SMS request details
   * @returns {Promise<SmsResult>} Send result
   */
  async send(req: SmsRequest): Promise<SmsResult> {
    const { data, error } = await supabase.functions.invoke('send-sms-notification', { body: req });
    if (error) return { success: false, error: error.message, provider: this.name };
    return { success: !!data?.success, externalId: data?.externalId, error: data?.error, provider: this.name };
  }
}

/**
 * IdentityService implementation
 * Manages multiple SMS providers and handles fallback logic
 * @class IdentityServiceImpl
 */
class IdentityServiceImpl {
  private providers: SmsProvider[] = [new EdgeFunctionProvider()];

  /**
   * Register a new SMS provider
   * @param {SmsProvider} p - Provider instance to register
   * @param {boolean} [prepend=true] - If true, adds to front of provider list (higher priority)
   */
  registerProvider(p: SmsProvider, prepend = true) {
    this.providers = prepend ? [p, ...this.providers] : [...this.providers, p];
  }

  /**
   * Send SMS using available providers
   * Tries providers in order until one succeeds
   * @param {SmsRequest} req - SMS request details
   * @returns {Promise<SmsResult>} Result from first successful provider or aggregate error
   */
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
