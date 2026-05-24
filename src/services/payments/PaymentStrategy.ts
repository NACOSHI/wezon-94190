/**
 * Payment Strategy Pattern
 * Each payment provider implements this interface.
 * Adding a new provider (Orange Money, Moov) = drop in a new file. No core changes.
 */

export interface PaymentRequest {
  amount: number;
  currency: string;
  bookingId: string;
  transactionId: string;
  metadata?: Record<string, any>;
}

export interface PaymentResult {
  success: boolean;
  externalId?: string;
  redirectUrl?: string;
  error?: string;
  raw?: any;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  error?: string;
}

export interface VerifyResult {
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'unknown';
  raw?: any;
}

export interface PaymentStrategy {
  readonly name: string;
  pay(req: PaymentRequest): Promise<PaymentResult>;
  refund(externalId: string, amount?: number): Promise<RefundResult>;
  verify(externalId: string): Promise<VerifyResult>;
}
