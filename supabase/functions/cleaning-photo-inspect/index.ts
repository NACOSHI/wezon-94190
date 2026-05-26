import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { scheduleId, beforeUrls = [], afterUrls = [] } = await req.json();
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const apiKey = Deno.env.get('LOVABLE_API_KEY');

    let cleanlinessScore = 75;
    let flags: string[] = [];
    let aiNotes = '';

    if (apiKey && afterUrls.length) {
      const { enforceAiQuota } = await import('../_shared/aiQuota.ts');
      const quota = await enforceAiQuota(req.headers.get('Authorization'), { userQuota: 30, globalQuota: 10000 });
      if (!quota.allowed && quota.response) return quota.response;

      const messages = [{
        role: 'user',
        content: [
          { type: 'text', text: 'Rate cleanliness of after-cleaning photos 0-100. List any visible issues (dirt, trash, stains). Reply JSON: {score:number, flags:string[], notes:string}' },
          ...afterUrls.slice(0, 4).map((u: string) => ({ type: 'image_url', image_url: { url: u } })),
        ],
      }];
      const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'google/gemini-2.5-flash', messages }),
      });
      const j = await r.json();
      try {
        const txt = j.choices?.[0]?.message?.content || '{}';
        const parsed = JSON.parse(txt.match(/\{[\s\S]*\}/)?.[0] || '{}');
        cleanlinessScore = parsed.score || cleanlinessScore;
        flags = parsed.flags || [];
        aiNotes = parsed.notes || '';
      } catch { /* keep defaults */ }
    }

    const { data } = await supabase.from('cleaning_inspections').insert({
      cleaning_schedule_id: scheduleId,
      before_photo_urls: beforeUrls,
      after_photo_urls: afterUrls,
      cleanliness_score: cleanlinessScore,
      flags: flags as any,
      ai_notes: aiNotes,
    }).select().single();

    return new Response(JSON.stringify({ inspection: data, score: cleanlinessScore, flags }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
