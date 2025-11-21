import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit } from "../_shared/rateLimiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[CSRF-TOKEN] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

// Generate secure random token
const generateToken = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("CSRF token request started");
    
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    // Check rate limit
    const identifier = user.id;
    const rateLimitResult = await checkRateLimit(supabaseClient, identifier, 'csrf-token');
    
    if (!rateLimitResult.allowed) {
      logStep("Rate limit exceeded", { userId: user.id });
      return new Response(JSON.stringify({ error: rateLimitResult.error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 429,
      });
    }

    logStep("User authenticated", { userId: user.id });

    if (req.method === "POST") {
      // Generate new CSRF token
      const csrfToken = generateToken();
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

      // Clean up old tokens for this user
      await supabaseClient
        .from("csrf_tokens")
        .delete()
        .eq("user_id", user.id);

      // Insert new token
      const { error: insertError } = await supabaseClient
        .from("csrf_tokens")
        .insert({
          user_id: user.id,
          token: csrfToken,
          expires_at: expiresAt.toISOString(),
          used: false
        });

      if (insertError) throw insertError;

      logStep("CSRF token generated", { userId: user.id, expiresAt });

      return new Response(JSON.stringify({ token: csrfToken }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    if (req.method === "PUT") {
      // Validate CSRF token
      const { token: csrfToken } = await req.json();
      
      if (!csrfToken) {
        throw new Error("CSRF token required");
      }

      const { data: tokenData, error: tokenError } = await supabaseClient
        .from("csrf_tokens")
        .select("*")
        .eq("user_id", user.id)
        .eq("token", csrfToken)
        .eq("used", false)
        .gt("expires_at", new Date().toISOString())
        .single();

      if (tokenError || !tokenData) {
        logStep("Invalid CSRF token", { userId: user.id, token: csrfToken });
        return new Response(JSON.stringify({ valid: false }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400,
        });
      }

      // Mark token as used
      await supabaseClient
        .from("csrf_tokens")
        .update({ used: true })
        .eq("id", tokenData.id);

      logStep("CSRF token validated", { userId: user.id });

      return new Response(JSON.stringify({ valid: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 405,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in CSRF token", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});