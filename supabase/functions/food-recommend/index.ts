import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { query, country, diet } = await req.json();
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const apiKey = Deno.env.get('LOVABLE_API_KEY');

    const { data: dishes } = await supabase
      .from('local_dishes')
      .select('id, name, region, country, description, ingredients, is_vegetarian, is_spicy')
      .eq(country ? 'country' : 'id', country || (dishes => dishes))
      .limit(50);

    let recommendations: any[] = (dishes || []).slice(0, 5);

    if (apiKey && (dishes?.length || 0) > 0) {
      const { enforceAiQuota } = await import('../_shared/aiQuota.ts');
      const quota = await enforceAiQuota(req.headers.get('Authorization'), { userQuota: 30, globalQuota: 10000 });
      if (!quota.allowed && quota.response) return quota.response;

      const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [{
            role: 'user',
            content: `User wants: "${query || 'local food'}". Diet: ${diet || 'none'}. From these dishes: ${JSON.stringify(dishes?.slice(0, 30))}. Return JSON array of top 5 dish IDs ranked: {ids:string[], reasoning:string}`,
          }],
        }),
      });
      const j = await r.json();
      try {
        const txt = j.choices?.[0]?.message?.content || '{}';
        const parsed = JSON.parse(txt.match(/\{[\s\S]*\}/)?.[0] || '{}');
        if (parsed.ids?.length) {
          recommendations = parsed.ids.map((id: string) => dishes?.find((d: any) => d.id === id)).filter(Boolean);
        }
      } catch { /* fallback */ }
    }

    await supabase.from('food_recommendations_log').insert({ query, context: { country, diet }, recommendations: recommendations as any });

    return new Response(JSON.stringify({ recommendations }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
