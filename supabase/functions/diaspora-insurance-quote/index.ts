import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CATALOG = {
  health_evac: { name: "Évacuation médicale d'urgence", price_usd: 5, partner: "AXA Mansard" },
  roadside: { name: "Assistance routière temps réel", price_usd: 5, partner: "Sanlam" },
  combo: { name: "Peace of Mind Combo", price_usd: 8, partner: "AXA Mansard" },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { product_code, coverage_days = 14, target_currency = "USD" } = await req.json();
    const product = CATALOG[product_code as keyof typeof CATALOG];
    if (!product) throw new Error("Unknown product");

    const rates: Record<string, number> = { USD: 1, EUR: 0.92, XOF: 610, GHS: 13.5, NGN: 1550 };
    const rate = rates[target_currency] || 1;
    const price_target = product.price_usd * rate;

    return new Response(
      JSON.stringify({
        success: true,
        product_code,
        product_name: product.name,
        partner_name: product.partner,
        price_usd: product.price_usd,
        price_target_currency: Math.round(price_target * 100) / 100,
        target_currency,
        coverage_days,
        terms_url: "https://wezon.co/legal/insurance",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : String(e) }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
