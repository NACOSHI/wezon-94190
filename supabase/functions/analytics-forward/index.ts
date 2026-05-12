// Phase F: ClickHouse / PostHog event forwarder scaffold.
// Add CLICKHOUSE_URL + CLICKHOUSE_TOKEN or POSTHOG_API_KEY secrets to enable.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    const { event_name, user_id, properties = {} } = await req.json();
    const ch = Deno.env.get('CLICKHOUSE_URL');
    const chToken = Deno.env.get('CLICKHOUSE_TOKEN');
    const ph = Deno.env.get('POSTHOG_API_KEY');
    const sentry = Deno.env.get('SENTRY_DSN');
    const results: Record<string, string> = {};

    if (ch && chToken) {
      try {
        await fetch(`${ch}/?query=INSERT%20INTO%20events%20FORMAT%20JSONEachRow`, {
          method: 'POST',
          headers: { 'X-ClickHouse-Key': chToken, 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_name, user_id, properties, ts: new Date().toISOString() }),
        });
        results.clickhouse = 'ok';
      } catch (e) { results.clickhouse = `err:${(e as Error).message}`; }
    }

    if (ph) {
      try {
        await fetch('https://app.posthog.com/capture/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: ph, event: event_name, distinct_id: user_id || 'anon', properties }),
        });
        results.posthog = 'ok';
      } catch (e) { results.posthog = `err:${(e as Error).message}`; }
    }

    return new Response(JSON.stringify({ forwarded: results, sentry_configured: !!sentry }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
