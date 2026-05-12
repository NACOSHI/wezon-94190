// Phase F: Resend transactional email scaffold. Add RESEND_API_KEY to enable.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { to, subject, html, from = 'Wezon <noreply@wezon.co>' } = await req.json();
    const key = Deno.env.get('RESEND_API_KEY');
    if (!key) return new Response(JSON.stringify({ error: 'RESEND_API_KEY not configured' }), { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject, html }),
    });
    const j = await r.json();
    return new Response(JSON.stringify(j), { status: r.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
