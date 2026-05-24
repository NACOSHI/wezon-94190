import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RiskRequest {
  event_type: string;
  event_category: 'auth' | 'booking' | 'payout' | 'listing' | 'identity';
  user_id?: string;
  device_fingerprint?: string;
  features?: Record<string, unknown>;
  resource_type?: string;
  resource_id?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body: RiskRequest = await req.json();
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    const features = body.features ?? {};

    // === Behavioral fraud scoring (Sift-style heuristics) ===
    let score = 0;
    const reasons: string[] = [];

    // Velocity checks
    if (body.user_id) {
      const { data: vCount } = await supabase.rpc('bump_velocity_counter', {
        p_actor_key: body.user_id,
        p_actor_type: 'user',
        p_counter_type: body.event_category,
        p_window_minutes: 60,
      });
      if (typeof vCount === 'number') {
        if (body.event_category === 'booking' && vCount > 3) { score += 30; reasons.push('rapid_bookings'); }
        if (body.event_category === 'payout' && vCount > 2) { score += 35; reasons.push('rapid_payouts'); }
        if (body.event_category === 'listing' && vCount > 5) { score += 25; reasons.push('rapid_listings'); }
      }
    }

    if (ip !== 'unknown') {
      const { data: ipCount } = await supabase.rpc('bump_velocity_counter', {
        p_actor_key: ip, p_actor_type: 'ip', p_counter_type: body.event_category, p_window_minutes: 60,
      });
      if (typeof ipCount === 'number' && ipCount > 10) { score += 25; reasons.push('high_ip_velocity'); }
    }

    // Device signals
    if (body.device_fingerprint) {
      const { data: dev } = await supabase.from('known_devices').select('*').eq('device_fingerprint', body.device_fingerprint).maybeSingle();
      if (dev) {
        if (dev.suspected_vpn) { score += 15; reasons.push('vpn_detected'); }
        if (dev.suspected_emulator) { score += 25; reasons.push('emulator_detected'); }
        const ageDays = (Date.now() - new Date(dev.first_seen_at).getTime()) / 86400000;
        if (ageDays < 1 && body.event_category === 'payout') { score += 30; reasons.push('new_device_payout'); }
        if (!dev.is_trusted && body.event_category === 'booking') { score += 10; reasons.push('untrusted_device'); }
      } else {
        score += 10; reasons.push('unknown_device');
      }
    }

    // Pricing anomaly
    if (body.event_category === 'listing' && features.price && features.city && features.property_type) {
      const { data: baseline } = await supabase.from('pricing_baselines')
        .select('median_price, std_dev').eq('city', features.city).eq('property_type', features.property_type).maybeSingle();
      if (baseline && baseline.std_dev > 0) {
        const z = Math.abs((Number(features.price) - baseline.median_price) / baseline.std_dev);
        if (z > 3) { score += 25; reasons.push('price_outlier'); }
      }
    }

    // Identity signals
    if (body.user_id) {
      const { data: kyc } = await supabase.from('id_verifications').select('verification_status').eq('user_id', body.user_id).order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (kyc?.verification_status === 'rejected') { score += 40; reasons.push('rejected_kyc'); }
      if (!kyc && (body.event_category === 'payout' || (body.event_category === 'booking' && Number(features.amount) > 200000))) {
        score += 15; reasons.push('no_kyc');
      }
    }

    score = Math.min(100, score);
    let decision: 'allow' | 'challenge' | 'review' | 'block' = 'allow';
    if (score >= 85) decision = 'block';
    else if (score >= 65) decision = 'review';
    else if (score >= 40) decision = 'challenge';

    // Persist signal
    const { data: signal } = await supabase.from('risk_signals').insert({
      user_id: body.user_id ?? null,
      event_type: body.event_type,
      event_category: body.event_category,
      risk_score: score,
      decision,
      features: { ...features, reasons },
      ip_address: ip,
      device_fingerprint: body.device_fingerprint ?? null,
      resource_type: body.resource_type ?? null,
      resource_id: body.resource_id ?? null,
    }).select('id').single();

    // Auto-queue payout reviews
    if (body.event_category === 'payout' && decision !== 'allow' && body.user_id) {
      await supabase.from('payout_reviews').insert({
        host_id: body.user_id,
        amount: Number(features.amount ?? 0),
        currency: String(features.currency ?? 'XOF'),
        risk_score: score,
        reasons,
      });
    }

    return new Response(JSON.stringify({ score, decision, reasons, signal_id: signal?.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('risk-score error', e);
    return new Response(JSON.stringify({ error: 'risk scoring failed', score: 0, decision: 'allow' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
