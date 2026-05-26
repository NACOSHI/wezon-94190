import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Catalog of integrations the app may use. `keys` = env vars to look for.
const CATALOG = [
  // Payments
  { id: "stripe", category: "Payments", name: "Stripe", keys: ["STRIPE_SECRET_KEY", "STRIPE_WEBHOOK_SECRET"], required: true, docs: "https://dashboard.stripe.com/apikeys" },
  { id: "mixx_yas", category: "Payments", name: "Mixx by YAS (T-Money)", keys: ["MIXX_YAS_API_KEY", "MIXX_YAS_MERCHANT_ID"], required: false, docs: "https://mixxbyyas.tg" },
  { id: "flooz", category: "Payments", name: "Flooz (Moov Africa)", keys: ["FLOOZ_API_KEY", "FLOOZ_MERCHANT_ID"], required: false, docs: "https://moov-africa.tg" },
  { id: "orange_money", category: "Payments", name: "Orange Money", keys: ["ORANGE_MONEY_CLIENT_ID", "ORANGE_MONEY_CLIENT_SECRET"], required: false, docs: "https://developer.orange.com" },
  { id: "mtn_momo", category: "Payments", name: "MTN Mobile Money", keys: ["MTN_MOMO_SUBSCRIPTION_KEY", "MTN_MOMO_API_USER", "MTN_MOMO_API_KEY"], required: false, docs: "https://momodeveloper.mtn.com" },
  { id: "wave", category: "Payments", name: "Wave Money", keys: ["WAVE_API_KEY"], required: false, docs: "https://docs.wave.com" },

  // Messaging
  { id: "twilio", category: "Messaging", name: "Twilio (SMS)", keys: ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_PHONE_NUMBER"], required: true, docs: "https://console.twilio.com" },
  { id: "whatsapp", category: "Messaging", name: "WhatsApp Business API", keys: ["WHATSAPP_BUSINESS_API_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_BUSINESS_ACCOUNT_ID", "WHATSAPP_VERIFY_TOKEN"], required: true, docs: "https://developers.facebook.com/docs/whatsapp" },
  { id: "resend", category: "Messaging", name: "Resend (Email)", keys: ["RESEND_API_KEY"], required: true, docs: "https://resend.com/api-keys" },
  { id: "fcm", category: "Messaging", name: "Push (FCM / APNS)", keys: ["FCM_SERVER_KEY"], required: false, docs: "https://console.firebase.google.com" },

  // Maps
  { id: "mapbox", category: "Maps", name: "Mapbox", keys: ["MAPBOX_PUBLIC_TOKEN"], required: true, docs: "https://account.mapbox.com" },
  { id: "gmaps", category: "Maps", name: "Google Maps (optional)", keys: ["GOOGLE_MAPS_API_KEY"], required: false, docs: "https://console.cloud.google.com" },

  // AI & Verification
  { id: "lovable_ai", category: "AI", name: "Lovable AI Gateway", keys: ["LOVABLE_API_KEY"], required: true, docs: "Auto-provisioned" },
  { id: "turnstile", category: "Security", name: "Cloudflare Turnstile", keys: ["TURNSTILE_SECRET_KEY"], required: false, docs: "https://dash.cloudflare.com" },
  { id: "onfido", category: "Verification", name: "Onfido (ID verify)", keys: ["ONFIDO_API_KEY"], required: false, docs: "https://onfido.com" },

  // Diaspora insurance partners
  { id: "axa", category: "Insurance", name: "AXA Partner", keys: ["AXA_PARTNER_API_KEY"], required: false, docs: "AXA partner portal" },
  { id: "sanlam", category: "Insurance", name: "Sanlam", keys: ["SANLAM_API_KEY"], required: false, docs: "Sanlam partner portal" },
];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");

    const sb = createClient(supabaseUrl, serviceKey);
    const { data: { user } } = await sb.auth.getUser(token);
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: isAdmin } = await sb.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const items = CATALOG.map((entry) => {
      const keyStatus = entry.keys.map((k) => ({ name: k, set: !!Deno.env.get(k) }));
      const configured = keyStatus.every((k) => k.set);
      return { ...entry, configured, keyStatus };
    });

    const summary = {
      total: items.length,
      configured: items.filter((i) => i.configured).length,
      requiredMissing: items.filter((i) => i.required && !i.configured).length,
    };

    return new Response(JSON.stringify({ items, summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
