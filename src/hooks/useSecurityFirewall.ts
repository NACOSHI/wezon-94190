import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SecurityEvent {
  eventType: string;
  eventCategory: string;
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  details?: Record<string, unknown>;
}

interface SecurityCheckResult {
  valid: boolean;
  blocked?: boolean;
  requestId?: string;
}

export function useSecurityFirewall() {
  const logSecurityEvent = useCallback(async (event: SecurityEvent): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('security-firewall', {
        body: {
          action: 'log_event',
          event_type: event.eventType,
          event_category: event.eventCategory,
          risk_level: event.riskLevel || 'low',
          details: event.details || {},
        },
      });

      if (error) {
        console.error('Failed to log security event:', error);
        return false;
      }

      return data?.logged || false;
    } catch (err) {
      console.error('Security logging error:', err);
      return false;
    }
  }, []);

  const validateRequest = useCallback(async (data: unknown): Promise<SecurityCheckResult> => {
    try {
      const { data: result, error } = await supabase.functions.invoke('security-firewall', {
        body: {
          action: 'validate_request',
          data,
        },
      });

      if (error) {
        return { valid: false };
      }

      return {
        valid: result?.valid || false,
        requestId: result?.request_id,
      };
    } catch (err) {
      console.error('Request validation error:', err);
      return { valid: false };
    }
  }, []);

  const checkIPBlocked = useCallback(async (ipAddress?: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase.functions.invoke('security-firewall', {
        body: {
          action: 'check_ip',
          ip_address: ipAddress,
        },
      });

      if (error) {
        return false;
      }

      return data?.blocked || false;
    } catch (err) {
      console.error('IP check error:', err);
      return false;
    }
  }, []);

  const checkAccountLockout = useCallback(async (email: string): Promise<{
    isLocked: boolean;
    lockedUntil?: string;
    attemptCount: number;
  }> => {
    try {
      const { data, error } = await supabase.functions.invoke('security-firewall', {
        body: {
          action: 'check_lockout',
          email,
        },
      });

      if (error) {
        return { isLocked: false, attemptCount: 0 };
      }

      return {
        isLocked: data?.is_locked || false,
        lockedUntil: data?.locked_until,
        attemptCount: data?.attempt_count || 0,
      };
    } catch (err) {
      console.error('Lockout check error:', err);
      return { isLocked: false, attemptCount: 0 };
    }
  }, []);

  // Client-side input sanitization
  const sanitizeInput = useCallback((input: string): string => {
    if (!input) return input;
    
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .trim();
  }, []);

  // Detect suspicious patterns
  const containsSuspiciousPatterns = useCallback((input: string): boolean => {
    const patterns = [
      /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      /union\s+select/gi,
      /insert\s+into/gi,
      /delete\s+from/gi,
      /drop\s+table/gi,
    ];

    return patterns.some(pattern => pattern.test(input));
  }, []);

  return {
    logSecurityEvent,
    validateRequest,
    checkIPBlocked,
    checkAccountLockout,
    sanitizeInput,
    containsSuspiciousPatterns,
  };
}
