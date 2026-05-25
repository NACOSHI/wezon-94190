import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { referral_id, beneficiary_phone, referrer_name } = await req.json();

    const { data: ref, error } = await supabase
      .from("diaspora_referrals")
      .select("*")
      .eq("id", referral_id)
      .single();
    if (error || !ref) throw new Error("Referral not found");

    const url = `https://wezon.co/thank-you/${ref.share_token}`;
    const message = `🎁 ${ref.beneficiary_name || ''} ${referrer_name || 'Un proche'} vous a offert un séjour Wezon ! Envoyez un message de remerciement (vidéo ou texte) : ${url}`;

    // Log invocation — IdentityService SMS provider will be wired here
    console.log("📱 WhatsApp/SMS to", beneficiary_phone || ref.beneficiary_phone, ":", message);

    await supabase
      .from("diaspora_referrals")
      .update({ invite_sent_at: new Date().toISOString() })
      .eq("id", referral_id);

    return new Response(
      JSON.stringify({ success: true, message_preview: message, recipient: beneficiary_phone || ref.beneficiary_phone }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : String(e) }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
