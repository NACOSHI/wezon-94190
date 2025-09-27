import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SMSVerificationRequest {
  phoneNumber: string;
  type: 'registration' | 'booking' | 'payment';
  csrfToken: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[SMS-VERIFICATION] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

// Generate 6-digit verification code
const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hash the verification code for storage
const hashCode = async (code: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(code);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Mock SMS sending (replace with real SMS service like Twilio)
const sendSMS = async (phoneNumber: string, message: string): Promise<boolean> => {
  logStep("Sending SMS", { phoneNumber, messageLength: message.length });
  
  // In production, integrate with actual SMS service
  // For demo purposes, we'll simulate success
  return true;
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
    logStep("SMS verification request started");
    
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header provided");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { phoneNumber, type, csrfToken }: SMSVerificationRequest = await req.json();

    logStep("SMS request data", { userId: user.id, phoneNumber, type });

    // Validate CSRF token
    const { data: tokenData, error: tokenError } = await supabaseClient
      .from("csrf_tokens")
      .select("*")
      .eq("user_id", user.id)
      .eq("token", csrfToken)
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .single();

    if (tokenError || !tokenData) {
      logStep("Invalid CSRF token", { userId: user.id });
      return new Response(JSON.stringify({ success: false, error: "Invalid security token" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Mark CSRF token as used
    await supabaseClient
      .from("csrf_tokens")
      .update({ used: true })
      .eq("id", tokenData.id);

    // Rate limiting: Check if user has requested too many codes recently
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { data: recentTokens } = await supabaseClient
      .from("mfa_tokens")
      .select("id")
      .eq("user_id", user.id)
      .eq("token_type", "sms_verification")
      .gte("created_at", oneMinuteAgo);

    if (recentTokens && recentTokens.length >= 3) {
      logStep("Rate limit exceeded", { userId: user.id, recentRequests: recentTokens.length });
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Too many verification requests. Please wait before requesting again." 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 429,
      });
    }

    // Generate verification code
    const verificationCode = generateVerificationCode();
    const hashedCode = await hashCode(verificationCode);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store verification token in database
    const { error: insertError } = await supabaseClient
      .from("mfa_tokens")
      .insert({
        user_id: user.id,
        token_hash: hashedCode,
        token_type: "sms_verification",
        expires_at: expiresAt.toISOString(),
        is_used: false
      });

    if (insertError) throw insertError;

    // Prepare SMS message
    const messages = {
      registration: `Wezon: Votre code de vérification est ${verificationCode}. Valide 10 min.`,
      booking: `Wezon: Code de confirmation réservation: ${verificationCode}. Valide 10 min.`,
      payment: `Wezon: Code de sécurité paiement: ${verificationCode}. Valide 10 min.`
    };

    const message = messages[type] || messages.registration;

    // Send SMS
    const smsSuccess = await sendSMS(phoneNumber, message);
    
    if (!smsSuccess) {
      throw new Error("Failed to send SMS");
    }

    // Log security event
    await supabaseClient.rpc('log_security_event', {
      event_type: 'sms_verification_sent',
      event_data: {
        phone_number: phoneNumber,
        verification_type: type,
        ip_address: req.headers.get('x-forwarded-for') || 'unknown'
      },
      risk_level: 'low'
    });

    logStep("SMS verification sent successfully", { 
      userId: user.id, 
      phoneNumber, 
      type,
      expiresAt 
    });

    return new Response(JSON.stringify({ 
      success: true,
      message: "Code de vérification envoyé par SMS",
      expiresIn: 600 // 10 minutes in seconds
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in SMS verification", { message: errorMessage });
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});