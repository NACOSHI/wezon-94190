import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-csrf-token, x-request-id',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
};

interface SecurityCheckRequest {
  action: 'validate_request' | 'check_ip' | 'log_event' | 'check_lockout';
  ip_address?: string;
  email?: string;
  user_agent?: string;
  event_type?: string;
  event_category?: string;
  risk_level?: string;
  details?: Record<string, unknown>;
}

// Suspicious patterns for input validation
const SUSPICIOUS_PATTERNS = [
  /(<script[\s\S]*?>[\s\S]*?<\/script>)/gi,
  /(javascript:)/gi,
  /(on\w+\s*=)/gi,
  /(union\s+select)/gi,
  /(insert\s+into)/gi,
  /(delete\s+from)/gi,
  /(drop\s+table)/gi,
  /(exec\s*\()/gi,
  /(\bor\b\s+\d+\s*=\s*\d+)/gi,
  /('--)/gi,
  /(\/\*[\s\S]*?\*\/)/gi,
];

function containsSuspiciousPatterns(input: string): boolean {
  return SUSPICIOUS_PATTERNS.some(pattern => pattern.test(input));
}

function sanitizeInput(input: string): string {
  if (!input) return input;
  
  // Remove potential XSS vectors
  let sanitized = input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
  
  return sanitized;
}

function generateRequestId(): string {
  return crypto.randomUUID();
}

serve(async (req) => {
  const requestId = generateRequestId();
  
  // Add request ID to response headers
  const responseHeaders = {
    ...corsHeaders,
    'Content-Type': 'application/json',
    'X-Request-ID': requestId,
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: responseHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get client IP
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    const userAgent = req.headers.get('user-agent') || 'unknown';

    // Check if IP is blocked
    const { data: blockedIP } = await supabaseClient
      .from('blocked_ips')
      .select('*')
      .eq('ip_address', clientIP)
      .or('is_permanent.eq.true,blocked_until.gt.now()')
      .single();

    if (blockedIP) {
      console.log(`Blocked IP attempt: ${clientIP}`);
      
      // Log the blocked attempt
      await supabaseClient.rpc('log_security_event', {
        p_event_type: 'blocked_ip_access',
        p_event_category: 'firewall',
        p_action: 'blocked',
        p_status: 'denied',
        p_risk_level: 'high',
        p_details: { ip_address: clientIP, reason: blockedIP.reason }
      });

      return new Response(
        JSON.stringify({ 
          error: 'Access denied',
          request_id: requestId 
        }),
        { status: 403, headers: responseHeaders }
      );
    }

    const body: SecurityCheckRequest = await req.json();
    
    // Validate input for suspicious patterns
    const inputString = JSON.stringify(body);
    if (containsSuspiciousPatterns(inputString)) {
      console.log(`Suspicious input detected from ${clientIP}`);
      
      await supabaseClient.rpc('log_security_event', {
        p_event_type: 'suspicious_input',
        p_event_category: 'firewall',
        p_action: 'blocked',
        p_status: 'denied',
        p_risk_level: 'high',
        p_details: { ip_address: clientIP, user_agent: userAgent }
      });

      return new Response(
        JSON.stringify({ 
          error: 'Invalid request',
          request_id: requestId 
        }),
        { status: 400, headers: responseHeaders }
      );
    }

    switch (body.action) {
      case 'validate_request': {
        // Comprehensive request validation
        const isValid = !containsSuspiciousPatterns(inputString);
        
        return new Response(
          JSON.stringify({ 
            valid: isValid,
            request_id: requestId,
            sanitized: true
          }),
          { headers: responseHeaders }
        );
      }

      case 'check_ip': {
        const ipToCheck = body.ip_address || clientIP;
        
        const { data: isBlocked } = await supabaseClient
          .rpc('is_ip_blocked', { p_ip_address: ipToCheck });

        return new Response(
          JSON.stringify({ 
            blocked: isBlocked || false,
            request_id: requestId 
          }),
          { headers: responseHeaders }
        );
      }

      case 'check_lockout': {
        if (!body.email) {
          return new Response(
            JSON.stringify({ error: 'Email required' }),
            { status: 400, headers: responseHeaders }
          );
        }

        const { data: lockoutData } = await supabaseClient
          .rpc('check_account_lockout', { p_email: body.email });

        return new Response(
          JSON.stringify({ 
            is_locked: lockoutData?.[0]?.is_locked || false,
            locked_until: lockoutData?.[0]?.locked_until,
            attempt_count: lockoutData?.[0]?.attempt_count || 0,
            request_id: requestId 
          }),
          { headers: responseHeaders }
        );
      }

      case 'log_event': {
        const { data: logId, error: logError } = await supabaseClient
          .rpc('log_security_event', {
            p_event_type: body.event_type || 'unknown',
            p_event_category: body.event_category || 'general',
            p_action: 'logged',
            p_status: 'success',
            p_risk_level: body.risk_level || 'low',
            p_details: body.details || {}
          });

        if (logError) {
          console.error('Failed to log security event:', logError);
        }

        return new Response(
          JSON.stringify({ 
            logged: !logError,
            log_id: logId,
            request_id: requestId 
          }),
          { headers: responseHeaders }
        );
      }

      default:
        return new Response(
          JSON.stringify({ 
            error: 'Invalid action',
            request_id: requestId 
          }),
          { status: 400, headers: responseHeaders }
        );
    }

  } catch (error) {
    console.error('Security firewall error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Security check failed',
        request_id: requestId 
      }),
      { status: 500, headers: responseHeaders }
    );
  }
});
