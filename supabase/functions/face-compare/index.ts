import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM = `You are a face verification system. Given two images (an ID document with a face, and a selfie), compare the faces and return JSON:
{
  "same_person": boolean,
  "similarity": number (0.0-1.0),
  "liveness": number (0.0-1.0, how live/real the selfie appears — flag printed photos, screens, masks),
  "notes": string
}
Be conservative. Return STRICT JSON only.`;

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { id_image_url, selfie_url } = await req.json();
    if (!id_image_url || !selfie_url) {
      return new Response(JSON.stringify({ error: 'both images required' }), { status: 400, headers: corsHeaders });
    }
    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    const { enforceAiQuota } = await import('../_shared/aiQuota.ts');
    const quota = await enforceAiQuota(req.headers.get('Authorization'), { userQuota: 30, globalQuota: 10000 });
    if (!quota.allowed && quota.response) return quota.response;

    const resp = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: 'google/gemini-2.5-pro',
        messages: [
          { role: 'system', content: SYSTEM },
          { role: 'user', content: [
            { type: 'text', text: 'Image 1: ID document. Image 2: live selfie.' },
            { type: 'image_url', image_url: { url: id_image_url } },
            { type: 'image_url', image_url: { url: selfie_url } },
          ]},
        ],
        response_format: { type: 'json_object' },
      }),
    });
    if (!resp.ok) {
      return new Response(JSON.stringify({ error: 'compare failed', status: resp.status }), { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const j = await resp.json();
    const content = j.choices?.[0]?.message?.content ?? '{}';
    let result: Record<string, unknown> = {};
    try { result = JSON.parse(content); } catch { result = { raw: content }; }
    return new Response(JSON.stringify(result), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error('face-compare error', e);
    return new Response(JSON.stringify({ error: 'face compare failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
