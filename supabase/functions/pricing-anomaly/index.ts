import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface Body {
  property_id?: string;
  refresh_baselines?: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body: Body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

    if (body.refresh_baselines) {
      const { data, error } = await supabase.rpc('refresh_pricing_baselines');
      if (error) throw error;
      return new Response(JSON.stringify({ refreshed: data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build target list
    const query = supabase.from('properties').select('id, host_id, location, property_type, price_per_night');
    const { data: properties, error: pErr } = body.property_id
      ? await query.eq('id', body.property_id)
      : await query.limit(500);

    if (pErr) throw pErr;
    if (!properties || properties.length === 0) {
      return new Response(JSON.stringify({ checked: 0, alerts: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: baselines } = await supabase.from('pricing_baselines').select('*');
    const blMap = new Map<string, any>();
    (baselines ?? []).forEach((b: any) =>
      blMap.set(`${b.city}::${b.property_type}`, b)
    );

    let created = 0;
    for (const p of properties) {
      if (!p.price_per_night || p.price_per_night <= 0) continue;
      const city = (p.location ?? '').split(',')[0]?.trim() || 'unknown';
      const ptype = p.property_type ?? 'unknown';
      const bl = blMap.get(`${city}::${ptype}`);
      if (!bl || bl.sample_size < 3 || bl.stddev_price <= 0) continue;

      const z = (Number(p.price_per_night) - Number(bl.mean_price)) / Number(bl.stddev_price);
      const absZ = Math.abs(z);
      let severity: 'info' | 'warn' | 'block' | null = null;
      if (absZ >= 3) severity = 'block';
      else if (absZ >= 2) severity = 'warn';
      else if (absZ >= 1.5) severity = 'info';
      if (!severity) continue;

      // Skip if already an open alert for this property at this severity
      const { data: existing } = await supabase
        .from('pricing_alerts')
        .select('id')
        .eq('property_id', p.id)
        .eq('status', 'open')
        .limit(1);
      if (existing && existing.length > 0) continue;

      await supabase.from('pricing_alerts').insert({
        property_id: p.id,
        host_id: p.host_id,
        city,
        property_type: ptype,
        current_price: p.price_per_night,
        baseline_mean: bl.mean_price,
        baseline_stddev: bl.stddev_price,
        z_score: Number(z.toFixed(2)),
        severity,
      });
      created++;
    }

    return new Response(JSON.stringify({ checked: properties.length, alerts: created }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('pricing-anomaly error', e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
