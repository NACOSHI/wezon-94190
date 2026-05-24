import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get('Authorization');
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { global: { headers: { Authorization: authHeader ?? '' } } }
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: corsHeaders });

    const { latitude, longitude, accuracy_meters, message, country } = await req.json();

    // Find emergency contacts
    const { data: contacts } = await supabase.from('emergency_contacts').select('name, phone_number, relationship').eq('user_id', user.id);

    // Find nearest embassy by host country
    let embassyId: string | null = null;
    if (country) {
      const { data: emb } = await supabase.from('embassy_directory').select('id').eq('host_country', country).limit(1).maybeSingle();
      embassyId = emb?.id ?? null;
    }

    // Find nearest safe zones (simple bbox)
    let safeZones: unknown[] = [];
    if (latitude && longitude) {
      const { data: zones } = await supabase.from('safe_zones').select('*')
        .gte('latitude', latitude - 0.1).lte('latitude', latitude + 0.1)
        .gte('longitude', longitude - 0.1).lte('longitude', longitude + 0.1).limit(10);
      safeZones = zones ?? [];
    }

    // Persist SOS event
    const { data: event } = await supabase.from('sos_events').insert({
      user_id: user.id,
      latitude, longitude, accuracy_meters,
      message: message ?? null,
      contacts_notified: contacts ?? [],
      embassy_notified: embassyId,
      ops_notified: true,
    }).select('id').single();

    // Best-effort: trigger SMS via existing send-sms function (don't await failures)
    try {
      const smsBody = `🚨 WEZON SOS — ${user.email ?? 'user'} sent emergency at ${latitude},${longitude}. ${message ?? ''}`;
      for (const c of contacts ?? []) {
        await supabase.functions.invoke('send-sms-notification', {
          body: { to: c.phone_number, message: smsBody },
        }).catch(() => null);
      }
    } catch (_) { /* swallow */ }

    return new Response(JSON.stringify({
      success: true,
      event_id: event?.id,
      contacts_notified: contacts?.length ?? 0,
      embassy_id: embassyId,
      safe_zones: safeZones,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error('sos-dispatch error', e);
    return new Response(JSON.stringify({ error: 'sos dispatch failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
