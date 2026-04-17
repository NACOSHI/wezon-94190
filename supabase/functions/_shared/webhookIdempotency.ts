/**
 * Idempotent webhook receiver helper.
 * West African connectivity is shaky — Stripe / Mobile Money may deliver the same event
 * multiple times. This guarantees we only process each (provider, external_event_id) once.
 */
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export interface IdempotencyResult {
  alreadyProcessed: boolean;
  recordId?: string;
}

export async function ensureIdempotent(
  supabase: SupabaseClient,
  provider: string,
  externalEventId: string,
  eventType: string,
  payload: any,
): Promise<IdempotencyResult> {
  const { data, error } = await supabase
    .from("webhook_events")
    .insert({
      provider,
      external_event_id: externalEventId,
      event_type: eventType,
      payload,
    })
    .select("id")
    .single();

  if (error) {
    // Unique violation (23505) → duplicate event, safe to ignore
    if ((error as any).code === "23505") {
      return { alreadyProcessed: true };
    }
    throw error;
  }
  return { alreadyProcessed: false, recordId: data.id };
}
