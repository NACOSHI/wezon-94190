import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `You are an ID document OCR system. Extract these fields from the image of a passport or national ID:
- document_type (passport/national_id/drivers_license)
- document_number
- full_name
- date_of_birth (YYYY-MM-DD)
- expiry_date (YYYY-MM-DD)
- nationality (ISO 3166-1 alpha-3)
- mrz_line_1, mrz_line_2 (if passport)
- gender (M/F/X)
- issuing_country
- confidence (0.0-1.0)

Return STRICT JSON only. If a field is missing, use null. Never refuse.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: corsHeaders });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: corsHeaders });

    const { image_url, document_type } = await req.json();
    if (!image_url) return new Response(JSON.stringify({ error: 'image_url required' }), { status: 400, headers: corsHeaders });

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    const { enforceAiQuota } = await import('../_shared/aiQuota.ts');
    const quota = await enforceAiQuota(authHeader, { userQuota: 30, globalQuota: 10000 });
    if (!quota.allowed && quota.response) return quota.response;

    const aiResp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: [
            { type: 'text', text: `Extract fields from this ${document_type ?? 'ID document'}.` },
            { type: 'image_url', image_url: { url: image_url } },
          ]},
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!aiResp.ok) {
      const t = await aiResp.text();
      console.error('AI gateway error', aiResp.status, t);
      return new Response(JSON.stringify({ error: 'ocr failed', status: aiResp.status }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const aiJson = await aiResp.json();
    const content = aiJson.choices?.[0]?.message?.content ?? '{}';
    let extracted: Record<string, unknown> = {};
    try { extracted = JSON.parse(content); } catch { extracted = { raw: content }; }

    return new Response(JSON.stringify({ extracted, confidence: extracted.confidence ?? null }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('id-ocr error', e);
    return new Response(JSON.stringify({ error: 'ocr failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
