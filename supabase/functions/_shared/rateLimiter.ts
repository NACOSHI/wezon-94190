import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export interface RateLimitConfig {
  maxRequests: number;
  windowMinutes: number;
}

export const rateLimitConfigs: Record<string, RateLimitConfig> = {
  'csrf-token': { maxRequests: 20, windowMinutes: 60 },
  'verify-payment': { maxRequests: 10, windowMinutes: 1 },
  'send-verification-sms': { maxRequests: 3, windowMinutes: 60 },
  'validate-input': { maxRequests: 100, windowMinutes: 1 },
};

export async function checkRateLimit(
  supabaseClient: any,
  identifier: string,
  endpoint: string
): Promise<{ allowed: boolean; error?: string }> {
  const config = rateLimitConfigs[endpoint];
  
  if (!config) {
    // No rate limit configured for this endpoint
    return { allowed: true };
  }

  try {
    const { data, error } = await supabaseClient.rpc('check_rate_limit', {
      p_identifier: identifier,
      p_endpoint: endpoint,
      p_max_requests: config.maxRequests,
      p_window_minutes: config.windowMinutes
    });

    if (error) {
      console.error(`Rate limit check error for ${endpoint}:`, error);
      // Fail open - allow request if rate limit check fails
      return { allowed: true };
    }

    if (data === false) {
      return { 
        allowed: false, 
        error: `Rate limit exceeded. Max ${config.maxRequests} requests per ${config.windowMinutes} minute(s).`
      };
    }

    return { allowed: true };
  } catch (error) {
    console.error(`Rate limit exception for ${endpoint}:`, error);
    // Fail open - allow request if rate limit check fails
    return { allowed: true };
  }
}
