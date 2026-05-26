import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export interface QuotaResult {
  allowed: boolean;
  reason?: string;
  userCount?: number;
  globalCount?: number;
  response?: Response;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Pre-flight AI quota check.
 * - Standard users: 30 requests / day
 * - VIP / premium / admin: 200 requests / day
 * - Global circuit breaker: 10,000 platform-wide / day
 *
 * Returns { allowed: false, response } if blocked — caller should `return response`.
 */
export async function enforceAiQuota(
  authHeader: string | null,
  opts: { userQuota?: number; globalQuota?: number; fallbackMessage?: string } = {}
): Promise<QuotaResult> {
  const userQuota = opts.userQuota ?? 30;
  const globalQuota = opts.globalQuota ?? 10000;

  if (!authHeader?.startsWith('Bearer ')) {
    return {
      allowed: false,
      reason: 'unauthorized',
      response: new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      ),
    };
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

  // Resolve user from JWT
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const token = authHeader.replace('Bearer ', '');
  const { data: claimsData } = await userClient.auth.getClaims(token);
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    return {
      allowed: false,
      reason: 'unauthorized',
      response: new Response(
        JSON.stringify({ error: 'Invalid session' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      ),
    };
  }

  const admin = createClient(supabaseUrl, serviceKey);
  const { data, error } = await admin.rpc('check_and_bump_ai_quota', {
    p_user_id: userId,
    p_user_quota: userQuota,
    p_global_quota: globalQuota,
  });

  if (error || !data || data.length === 0) {
    // Fail open — log but don't block on infra error
    console.error('AI quota check failed:', error);
    return { allowed: true };
  }

  const row = data[0];
  if (!row.allowed) {
    const fallback =
      row.reason === 'global_quota_exceeded'
        ? opts.fallbackMessage ??
          'Our AI assistant is currently experiencing high demand. Please try again shortly.'
        : 'Daily AI quota reached. Upgrade to VIP/Premium for higher limits.';

    return {
      allowed: false,
      reason: row.reason,
      userCount: row.user_count,
      globalCount: row.global_count,
      response: new Response(
        JSON.stringify({
          error: fallback,
          reason: row.reason,
          user_count: row.user_count,
          global_count: row.global_count,
        }),
        {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '3600' },
        }
      ),
    };
  }

  return { allowed: true, userCount: row.user_count, globalCount: row.global_count };
}
