import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const sevenDaysOut = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];

    const { data: transfers } = await supabase
      .from('airport_transfers')
      .select('airport_code, arrival_date')
      .gte('arrival_date', today)
      .lte('arrival_date', sevenDaysOut);

    const counts: Record<string, number> = {};
    (transfers || []).forEach((t: any) => { counts[t.airport_code] = (counts[t.airport_code] || 0) + 1; });

    const updates = [];
    for (const [code, arrivals_7d] of Object.entries(counts)) {
      const baseline = Math.max(10, Math.round(arrivals_7d * 0.6));
      const ratio = arrivals_7d / baseline;
      const surge = ratio > 1.5 ? Math.min(1.5, 1 + (ratio - 1) * 0.4) : 1.0;
      updates.push({
        airport_code: code,
        surge_multiplier: surge,
        arrivals_7d,
        baseline,
        active_until: new Date(Date.now() + 7 * 86400000).toISOString(),
        computed_at: new Date().toISOString(),
      });
    }
    if (updates.length) await supabase.from('airport_surge').insert(updates);

    return new Response(JSON.stringify({ updated: updates.length, surges: updates }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
