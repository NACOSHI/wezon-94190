import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ValidationResult {
  valid: boolean;
  normalized?: string;
  sanitized?: string;
  value?: number;
  error?: string;
}

export const useSecureInput = () => {
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const validateInput = useCallback(async (
    type: 'phone' | 'email' | 'text' | 'amount',
    value: string,
    context?: any
  ): Promise<ValidationResult> => {
    if (!value) {
      return { valid: false, error: 'Value is required' };
    }

    setIsValidating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('validate-input', {
        body: { type, value, context }
      });

      if (error) {
        console.error('Validation error:', error);
        return { valid: false, error: 'Validation failed' };
      }

      return data;
    } catch (error) {
      console.error('Validation request failed:', error);
      return { valid: false, error: 'Validation request failed' };
    } finally {
      setIsValidating(false);
    }
  }, []);

  const validatePhoneNumber = useCallback(async (phone: string) => {
    return validateInput('phone', phone);
  }, [validateInput]);

  const validateEmail = useCallback(async (email: string) => {
    return validateInput('email', email);
  }, [validateInput]);

  const sanitizeText = useCallback(async (text: string) => {
    return validateInput('text', text);
  }, [validateInput]);

  const validateAmount = useCallback(async (amount: string) => {
    return validateInput('amount', amount);
  }, [validateInput]);

  return {
    validateInput,
    validatePhoneNumber,
    validateEmail,
    sanitizeText,
    validateAmount,
    isValidating
  };
};