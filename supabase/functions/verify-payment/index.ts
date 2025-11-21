import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit } from "../_shared/rateLimiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PaymentVerificationRequest {
  amount: number;
  method: string;
  phoneNumber?: string;
  bookingId?: string;
  csrfToken: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[PAYMENT-VERIFICATION] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

const validatePaymentMethod = (method: string, phoneNumber?: string): { valid: boolean; error?: string } => {
  const validMethods = ['tmoney', 'mixx', 'flooz', 'mtn', 'moov', 'orange', 'coris', 'cash', 'stripe', 'crypto'];
  
  if (!validMethods.includes(method)) {
    return { valid: false, error: 'Invalid payment method' };
  }

  // Mobile money methods require phone number
  const mobileMethods = ['tmoney', 'mixx', 'flooz', 'mtn', 'moov', 'orange', 'coris'];
  if (mobileMethods.includes(method) && !phoneNumber) {
    return { valid: false, error: 'Phone number required for mobile money payments' };
  }

  return { valid: true };
};

const validateAmount = (amount: number): { valid: boolean; error?: string } => {
  if (amount <= 0) {
    return { valid: false, error: 'Amount must be positive' };
  }
  if (amount > 10000000) { // 10M FCFA max
    return { valid: false, error: 'Amount exceeds maximum limit (10,000,000 FCFA)' };
  }
  if (amount < 100) { // 100 FCFA min
    return { valid: false, error: 'Amount below minimum limit (100 FCFA)' };
  }
  return { valid: true };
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
    logStep("Payment verification started");
    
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
    const rateLimitResult = await checkRateLimit(supabaseClient, identifier, 'verify-payment');
    
    if (!rateLimitResult.allowed) {
      logStep("Rate limit exceeded", { userId: user.id });
      return new Response(JSON.stringify({ valid: false, error: rateLimitResult.error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 429,
      });
    }

    const { amount, method, phoneNumber, bookingId, csrfToken }: PaymentVerificationRequest = await req.json();

    logStep("Payment data received", { userId: user.id, amount, method, hasPhone: !!phoneNumber });

    // Validate CSRF token first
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
      return new Response(JSON.stringify({ valid: false, error: "Invalid security token" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Mark CSRF token as used
    await supabaseClient
      .from("csrf_tokens")
      .update({ used: true })
      .eq("id", tokenData.id);

    // Validate amount
    const amountValidation = validateAmount(amount);
    if (!amountValidation.valid) {
      logStep("Invalid amount", { amount, error: amountValidation.error });
      return new Response(JSON.stringify({ valid: false, error: amountValidation.error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Validate payment method
    const methodValidation = validatePaymentMethod(method, phoneNumber);
    if (!methodValidation.valid) {
      logStep("Invalid payment method", { method, error: methodValidation.error });
      return new Response(JSON.stringify({ valid: false, error: methodValidation.error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Log security event for payment attempt
    await supabaseClient.rpc('log_security_event', {
      event_type: 'payment_verification',
      event_data: {
        amount,
        method,
        booking_id: bookingId,
        ip_address: req.headers.get('x-forwarded-for') || 'unknown'
      },
      risk_level: amount > 1000000 ? 'high' : 'medium'
    });

    // Calculate transaction fee (example: 2% for mobile money, 3% for international cards, 0.5% for crypto)
    let transactionFee = 0;
    const mobileMethods = ['tmoney', 'mixx', 'flooz', 'mtn', 'moov', 'orange', 'coris'];
    if (mobileMethods.includes(method)) {
      transactionFee = Math.round(amount * 0.02); // 2%
    } else if (method === 'stripe') {
      transactionFee = Math.round(amount * 0.03); // 3%
    } else if (method === 'crypto') {
      transactionFee = Math.round(amount * 0.005); // 0.5%
    }

    const totalAmount = amount + transactionFee;

    logStep("Payment verification successful", { 
      userId: user.id, 
      amount, 
      transactionFee, 
      totalAmount,
      method 
    });

    return new Response(JSON.stringify({ 
      valid: true,
      amount,
      transactionFee,
      totalAmount,
      method,
      verificationId: crypto.randomUUID()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in payment verification", { message: errorMessage });
    return new Response(JSON.stringify({ valid: false, error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});