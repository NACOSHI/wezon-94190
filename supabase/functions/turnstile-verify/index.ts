import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { token } = await req.json();
    const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
    if (!secret) {
      // Soft-fail when not configured so the app still works in dev.
      return new Response(JSON.stringify({ success: true, configured: false }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    if (!token) return new Response(JSON.stringify({ success: false, error: 'token required' }), { status: 400, headers: corsHeaders });

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';
    const form = new URLSearchParams();
    form.append('secret', secret);
    form.append('response', token);
    if (ip) form.append('remoteip', ip);

    const cf = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const result = await cf.json();
    return new Response(JSON.stringify({ success: !!result.success, configured: true, raw: result }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('turnstile-verify error', e);
    return new Response(JSON.stringify({ success: false, error: 'verify failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
