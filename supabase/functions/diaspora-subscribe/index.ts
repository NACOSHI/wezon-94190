import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth) throw new Error("Not authenticated");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { global: { headers: { Authorization: auth } } }
    );

    const { data: { user } } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
    if (!user) throw new Error("Not authenticated");

    const { plan_code } = await req.json();
    if (!plan_code) throw new Error("plan_code required");

    const { data: plan, error: planErr } = await supabase
      .from("diaspora_subscription_plans")
      .select("*")
      .eq("code", plan_code)
      .single();
    if (planErr || !plan) throw new Error("Plan not found");

    // Cancel existing active subscriptions
    await supabase
      .from("diaspora_subscriptions")
      .update({ status: "canceled" })
      .eq("user_id", user.id)
      .in("status", ["active", "trialing"]);

    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { data: sub, error: subErr } = await supabase
      .from("diaspora_subscriptions")
      .insert({
        user_id: user.id,
        plan_code,
        status: plan.price_eur === 0 ? "active" : "trialing",
        current_period_end: periodEnd.toISOString(),
      })
      .select()
      .single();
    if (subErr) throw subErr;

    // TODO: when Stripe is configured for recurring billing, create a Checkout Session here
    // and return checkout_url. For now we return the subscription record.
    return new Response(
      JSON.stringify({ success: true, subscription: sub, checkout_url: null }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : String(e) }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
