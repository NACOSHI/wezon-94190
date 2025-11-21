import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { checkRateLimit } from "../_shared/rateLimiter.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ValidationRequest {
  type: 'phone' | 'email' | 'text' | 'amount';
  value: string;
  context?: any;
}

const logStep = (step: string, details?: any) => {
  console.log(`[INPUT-VALIDATION] ${step}${details ? ` - ${JSON.stringify(details)}` : ''}`);
};

// Phone number validation for West African countries
const validatePhoneNumber = (phone: string): { valid: boolean; normalized?: string; error?: string } => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check for common West African patterns
  const patterns = [
    { country: 'Togo', regex: /^228(90|91|92|93|70|79)\d{6}$/, format: '+228 XX XX XX XX' },
    { country: 'Benin', regex: /^229(90|91|92|93|94|95|96|97|98|99|60|61|62|63|64|65|66|67|68|69)\d{6}$/, format: '+229 XX XX XX XX' },
    { country: 'Burkina Faso', regex: /^226(70|71|72|73|74|75|76|77|78|79|50|51|52|53|54|55|56|57|58|59)\d{6}$/, format: '+226 XX XX XX XX' }
  ];
  
  for (const pattern of patterns) {
    if (pattern.regex.test(cleaned)) {
      const normalized = `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)} ${cleaned.slice(9)}`;
      return { valid: true, normalized };
    }
  }
  
  return { valid: false, error: 'Invalid phone number format for supported countries (Togo, Benin, Burkina Faso)' };
};

// XSS protection - sanitize HTML content
const sanitizeText = (text: string): string => {
  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
};

// Email validation
const validateEmail = (email: string): { valid: boolean; error?: string } => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  return { valid: true };
};

// Amount validation
const validateAmount = (amount: string): { valid: boolean; value?: number; error?: string } => {
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return { valid: false, error: 'Invalid amount' };
  }
  if (numAmount > 10000000) { // 10M FCFA max
    return { valid: false, error: 'Amount exceeds maximum limit' };
  }
  return { valid: true, value: numAmount };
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
    logStep("Validation request started");
    
    // Rate limiting based on IP
    const identifier = req.headers.get('x-forwarded-for') || 'unknown';
    const rateLimitResult = await checkRateLimit(supabaseClient, identifier, 'validate-input');
    
    if (!rateLimitResult.allowed) {
      logStep("Rate limit exceeded", { identifier });
      return new Response(JSON.stringify({ valid: false, error: rateLimitResult.error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 429,
      });
    }
    
    const { type, value, context }: ValidationRequest = await req.json();
    
    if (!type || !value) {
      throw new Error("Type and value are required");
    }

    logStep("Validating input", { type, valueLength: value.length });
    
    let result: any = {};
    
    switch (type) {
      case 'phone':
        result = validatePhoneNumber(value);
        break;
      case 'email':
        result = validateEmail(value);
        break;
      case 'text':
        result = { valid: true, sanitized: sanitizeText(value) };
        break;
      case 'amount':
        result = validateAmount(value);
        break;
      default:
        throw new Error("Unsupported validation type");
    }

    logStep("Validation completed", { type, valid: result.valid });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in validation", { message: errorMessage });
    return new Response(JSON.stringify({ valid: false, error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});