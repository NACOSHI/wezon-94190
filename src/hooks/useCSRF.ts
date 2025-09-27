import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useCSRF = () => {
  const [csrfToken, setCSRFToken] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const generateToken = useCallback(async (): Promise<string> => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('csrf-token', {
        method: 'POST'
      });

      if (error) {
        console.error('CSRF token generation error:', error);
        toast({
          title: "Erreur de sécurité",
          description: "Impossible de générer le token de sécurité",
          variant: "destructive"
        });
        return '';
      }

      const token = data.token;
      setCSRFToken(token);
      return token;
    } catch (error) {
      console.error('CSRF token request failed:', error);
      toast({
        title: "Erreur de sécurité",
        description: "Échec de la génération du token de sécurité",
        variant: "destructive"
      });
      return '';
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const validateToken = useCallback(async (token: string): Promise<boolean> => {
    if (!token) {
      return false;
    }

    try {
      const { data, error } = await supabase.functions.invoke('csrf-token', {
        method: 'PUT',
        body: { token }
      });

      if (error) {
        console.error('CSRF token validation error:', error);
        return false;
      }

      return data.valid === true;
    } catch (error) {
      console.error('CSRF token validation failed:', error);
      return false;
    }
  }, []);

  const getValidToken = useCallback(async (): Promise<string> => {
    if (csrfToken) {
      // Check if current token is still valid by attempting validation
      const isValid = await validateToken(csrfToken);
      if (isValid) {
        return csrfToken;
      }
    }
    
    // Generate new token if none exists or current is invalid
    return await generateToken();
  }, [csrfToken, validateToken, generateToken]);

  // Auto-generate token on mount for authenticated users
  useEffect(() => {
    const checkAuthAndGenerateToken = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user && !csrfToken) {
        await generateToken();
      }
    };

    checkAuthAndGenerateToken();
  }, []);

  return {
    csrfToken,
    generateToken,
    validateToken,
    getValidToken,
    isLoading
  };
};