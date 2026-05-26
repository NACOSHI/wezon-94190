import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { password, action } = await req.json();

    if (!password || typeof password !== 'string') {
      return new Response(
        JSON.stringify({ authorized: false, error: 'Password required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    const userAgent = req.headers.get('user-agent') || 'unknown';

    // Server-side velocity guard: count failed attempts from this IP in last 15 min
    const windowStart = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count: recentFailures } = await supabaseAdmin
      .from('admin_auth_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('ip_address', clientIp)
      .eq('is_successful', false)
      .gte('attempted_at', windowStart);

    if ((recentFailures ?? 0) >= 3) {
      await supabaseAdmin.rpc('log_security_event', {
        p_event_type: 'admin_auth_rate_limited',
        p_event_category: 'authentication',
        p_action: 'admin_login',
        p_status: 'blocked',
        p_risk_level: 'critical',
        p_details: { ip: clientIp, failures: recentFailures, timestamp: new Date().toISOString() },
      });
      return new Response(
        JSON.stringify({ error: 'Too many attempts. Account locked for 15 minutes.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '900' } }
      );
    }

    const masterPassword = Deno.env.get('WEZON_ADMIN_MASTER_PASSWORD');
    if (!masterPassword) {
      console.error('WEZON_ADMIN_MASTER_PASSWORD not configured');
      return new Response(
        JSON.stringify({ authorized: false, error: 'System not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Constant-time comparison to prevent timing attacks
    const encoder = new TextEncoder();
    const a = encoder.encode(password);
    const b = encoder.encode(masterPassword);

    let isMatch = a.length === b.length;
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
      if ((a[i] ?? 0) !== (b[i] ?? 0)) {
        isMatch = false;
      }
    }

    if (!isMatch) {
      await supabaseAdmin.from('admin_auth_attempts').insert({
        ip_address: clientIp,
        user_agent: userAgent,
        is_successful: false,
      });

      await supabaseAdmin.rpc('log_security_event', {
        p_event_type: 'admin_auth_failed',
        p_event_category: 'authentication',
        p_action: 'admin_login',
        p_status: 'denied',
        p_risk_level: 'critical',
        p_details: { ip: clientIp, user_agent: userAgent, timestamp: new Date().toISOString() },
      });

      return new Response(
        JSON.stringify({ authorized: false, error: 'Access denied' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabaseAdmin.from('admin_auth_attempts').insert({
      ip_address: clientIp,
      user_agent: userAgent,
      is_successful: true,
    });


    // Generate a short-lived admin token (1 hour)
    const tokenData = {
      role: 'wezon_master_admin',
      issued: Date.now(),
      expires: Date.now() + 3600000,
    };
    
    // Create a simple HMAC token
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(masterPassword),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(JSON.stringify(tokenData))
    );
    const token = btoa(JSON.stringify(tokenData)) + '.' + 
      btoa(String.fromCharCode(...new Uint8Array(signature)));

    // Log successful admin auth
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    await supabase.rpc('log_security_event', {
      p_event_type: 'admin_auth_success',
      p_event_category: 'authentication',
      p_action: 'admin_login',
      p_status: 'success',
      p_risk_level: 'high',
      p_details: {
        ip: req.headers.get('x-forwarded-for') || 'unknown',
        timestamp: new Date().toISOString(),
      }
    });

    return new Response(
      JSON.stringify({ 
        authorized: true, 
        token,
        expires: tokenData.expires 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Admin auth error:', error);
    return new Response(
      JSON.stringify({ authorized: false, error: 'Authentication failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
