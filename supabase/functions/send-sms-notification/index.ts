import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SMSRequest {
  phoneNumber: string;
  message: string;
  messageType: string;
}

const logStep = (step: string, data?: any) => {
  console.log(`[SMS-NOTIFICATION] ${step}`, data ? JSON.stringify(data) : "");
};

// SMS Provider abstraction - can be extended for different providers
const sendSMSViaProvider = async (phoneNumber: string, message: string): Promise<{ success: boolean; externalId?: string; error?: string }> => {
  logStep("Sending SMS", { phoneNumber: phoneNumber.slice(0, 6) + "****", messageLength: message.length });
  
  // In production, integrate with actual SMS providers:
  // - MTN Mobile Money SMS API (West Africa)
  // - Orange SMS Gateway
  // - Twilio (international)
  // - Africa's Talking
  
  // For now, simulate success
  const externalId = `sms_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  
  // Simulate 95% success rate
  const isSuccess = Math.random() > 0.05;
  
  if (isSuccess) {
    return { success: true, externalId };
  } else {
    return { success: false, error: "Network timeout" };
  }
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from auth header
    const authHeader = req.headers.get("authorization");
    let userId: string | null = null;
    
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id || null;
    }

    const { phoneNumber, message, messageType } = await req.json() as SMSRequest;

    if (!phoneNumber || !message) {
      return new Response(
        JSON.stringify({ error: "Phone number and message are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logStep("Processing SMS request", { messageType, hasUser: !!userId });

    // Check user's notification preferences if authenticated
    if (userId) {
      const { data: prefs } = await supabase
        .from("user_notification_preferences")
        .select("sms_enabled")
        .eq("user_id", userId)
        .single();

      if (prefs && !prefs.sms_enabled) {
        logStep("SMS disabled for user");
        return new Response(
          JSON.stringify({ success: false, reason: "sms_disabled" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    // Send SMS via provider
    const result = await sendSMSViaProvider(phoneNumber, message);

    // Update SMS record in database
    if (userId) {
      await supabase
        .from("sms_notifications")
        .update({
          status: result.success ? "sent" : "failed",
          external_id: result.externalId,
          error_message: result.error,
          sent_at: result.success ? new Date().toISOString() : null,
        })
        .eq("user_id", userId)
        .eq("phone_number", phoneNumber)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1);
    }

    // Log security event
    await supabase.rpc("log_security_event", {
      p_event_type: "sms_sent",
      p_event_category: "notification",
      p_action: `send_${messageType}`,
      p_status: result.success ? "success" : "failure",
      p_risk_level: "low",
      p_details: {
        message_type: messageType,
        success: result.success,
        phone_prefix: phoneNumber.slice(0, 6),
      },
    });

    logStep("SMS processed", { success: result.success });

    return new Response(
      JSON.stringify({
        success: result.success,
        externalId: result.externalId,
        error: result.error,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logStep("Error", { error: errorMessage });
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
