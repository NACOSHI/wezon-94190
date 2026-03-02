import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface PushRequest {
  userId?: string;
  title: string;
  body: string;
  url?: string;
  data?: Record<string, string>;
}

const logStep = (step: string, data?: any) => {
  console.log(`[PUSH-NOTIFICATION] ${step}`, data ? JSON.stringify(data) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get("authorization");
    let callerId: string | null = null;
    
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);
      callerId = user?.id || null;
    }

    const { userId, title, body, url, data: extraData } = await req.json() as PushRequest;
    const targetUserId = userId || callerId;

    if (!targetUserId || !title || !body) {
      return new Response(
        JSON.stringify({ error: "userId, title, and body are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logStep("Processing push notification", { targetUserId, title });

    // Check user preferences
    const { data: prefs } = await supabase
      .from("user_notification_preferences")
      .select("push_enabled")
      .eq("user_id", targetUserId)
      .single();

    if (prefs && !prefs.push_enabled) {
      logStep("Push disabled for user");
      return new Response(
        JSON.stringify({ success: false, reason: "push_disabled" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Store notification in the notifications table for in-app display
    const { error: insertError } = await supabase
      .from("notifications")
      .insert({
        user_id: targetUserId,
        title,
        message: body,
        type: "push",
        action_url: url || null,
      });

    if (insertError) {
      logStep("Error storing notification", { error: insertError.message });
    }

    // Log the event
    await supabase.rpc("log_security_event", {
      p_event_type: "push_notification_sent",
      p_event_category: "notification",
      p_action: "send_push",
      p_status: "success",
      p_risk_level: "low",
      p_details: { title, target_user: targetUserId },
    });

    logStep("Push notification stored successfully");

    return new Response(
      JSON.stringify({ success: true }),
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
