// Mobile Money webhook receiver (T-Money / FLOOZ / MTN / Orange aggregator callbacks).
// Public endpoint. Verifies HMAC-SHA256 signature using MOBILE_MONEY_WEBHOOK_SECRET.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { ensureIdempotent } from "../_shared/webhookIdempotency.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-mm-signature",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

async function verifyHmac(rawBody: string, signature: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const expected = Array.from(new Uint8Array(sigBuf)).map(b => b.toString(16).padStart(2, "0")).join("");
  // constant-time compare
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const signature = req.headers.get("x-mm-signature") ?? "";
  const secret = Deno.env.get("MOBILE_MONEY_WEBHOOK_SECRET") ?? "";
  const rawBody = await req.text();

  if (!signature || !secret || !(await verifyHmac(rawBody, signature, secret))) {
    return new Response(JSON.stringify({ error: "Invalid signature" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let payload: any;
  try { payload = JSON.parse(rawBody); } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Expected shape: { event_id, provider, status, transaction_id, amount, booking_id?, ... }
  const { event_id, provider = "mobile_money", status, transaction_id, booking_id } = payload;
  if (!event_id || !transaction_id || !status) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const idem = await ensureIdempotent(supabase, provider, event_id, status, payload);
  if (idem.alreadyProcessed) {
    return new Response(JSON.stringify({ received: true, duplicate: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const mappedStatus = status === "SUCCESS" || status === "completed" ? "completed"
      : status === "FAILED" || status === "failed" ? "failed"
      : status === "REFUNDED" ? "refunded" : "pending";

    await supabase.from("payment_transactions")
      .update({ payment_status: mappedStatus, transaction_id, updated_at: new Date().toISOString() })
      .eq("transaction_id", transaction_id);

    if (mappedStatus === "completed" && booking_id) {
      await supabase.from("bookings").update({ status: "confirmed" }).eq("id", booking_id);
    }
  } catch (err) {
    console.error("Mobile money webhook handler error:", err);
    return new Response(JSON.stringify({ error: "Processing failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
