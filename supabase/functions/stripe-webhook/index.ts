// Stripe webhook receiver — signature-verified + idempotent.
// Public endpoint (no JWT). Stripe signs every request with STRIPE_WEBHOOK_SECRET.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";
import { ensureIdempotent } from "../_shared/webhookIdempotency.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") ?? "", {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
});
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  const signature = req.headers.get("stripe-signature");
  if (!signature || !webhookSecret) {
    return new Response(JSON.stringify({ error: "Missing signature or webhook secret" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe signature verification failed:", err);
    return new Response(JSON.stringify({ error: "Invalid signature" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Idempotency — Stripe may retry the same event_id.
  const idem = await ensureIdempotent(supabase, "stripe", event.id, event.type, event as any);
  if (idem.alreadyProcessed) {
    return new Response(JSON.stringify({ received: true, duplicate: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
      case "checkout.session.completed": {
        const obj = event.data.object as any;
        const transactionId = obj.id;
        const bookingId = obj.metadata?.booking_id ?? null;
        await supabase.from("payment_transactions")
          .update({ payment_status: "completed", transaction_id: transactionId, updated_at: new Date().toISOString() })
          .eq("transaction_id", transactionId);
        if (bookingId) {
          await supabase.from("bookings").update({ status: "confirmed" }).eq("id", bookingId);
        }
        break;
      }
      case "payment_intent.payment_failed":
      case "charge.failed": {
        const obj = event.data.object as any;
        await supabase.from("payment_transactions")
          .update({ payment_status: "failed", updated_at: new Date().toISOString() })
          .eq("transaction_id", obj.id);
        break;
      }
      case "charge.refunded": {
        const obj = event.data.object as any;
        await supabase.from("payment_transactions")
          .update({ payment_status: "refunded", updated_at: new Date().toISOString() })
          .eq("transaction_id", obj.payment_intent);
        break;
      }
      default:
        console.log("Unhandled Stripe event:", event.type);
    }
  } catch (err) {
    console.error("Stripe webhook handler error:", err);
    return new Response(JSON.stringify({ error: "Processing failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
