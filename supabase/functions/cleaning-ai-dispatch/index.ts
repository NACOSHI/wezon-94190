import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { scheduleId } = await req.json();
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    const { data: sched } = await supabase.from('cleaning_schedules').select('*, properties(latitude, longitude, location)').eq('id', scheduleId).maybeSingle();
    if (!sched) return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: corsHeaders });

    const propLoc = (sched as any).properties;
    const city = propLoc?.location?.split(',')[0]?.trim();

    const { data: cleaners } = await supabase
      .from('cleaner_profiles')
      .select('*')
      .eq('is_available', true)
      .eq('city', city || '');

    if (!cleaners?.length) return new Response(JSON.stringify({ assigned: false, reason: 'no cleaners available' }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    let best = cleaners[0];
    let bestScore = -Infinity;
    for (const c of cleaners) {
      let dist = 999;
      if (c.latitude && c.longitude && propLoc?.latitude && propLoc?.longitude) {
        dist = distanceKm({ lat: c.latitude, lng: c.longitude }, { lat: propLoc.latitude, lng: propLoc.longitude });
      }
      const score = (Number(c.rating) || 3) * 10 - dist;
      if (score > bestScore) { bestScore = score; best = c; }
    }

    await supabase.from('cleaning_schedules').update({ cleaner_id: best.user_id, status: 'assigned' }).eq('id', scheduleId);

    return new Response(JSON.stringify({ assigned: true, cleaner_id: best.user_id, cleaner_name: best.full_name, score: bestScore }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
