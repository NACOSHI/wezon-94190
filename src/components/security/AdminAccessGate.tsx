import React, { useState, useCallback } from 'react';
import { Shield, Lock, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AdminAccessGateProps {
  children: React.ReactNode;
  onAuthorized?: (token: string) => void;
}

export const AdminAccessGate: React.FC<AdminAccessGateProps> = ({ children, onAuthorized }) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const { toast } = useToast();

  const handleAuthenticate = useCallback(async () => {
    if (lockedUntil && Date.now() < lockedUntil) {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 60000);
      toast({
        title: "Accès verrouillé",
        description: `Trop de tentatives. Réessayez dans ${remaining} minute(s).`,
        variant: "destructive",
      });
      return;
    }

    if (!password.trim()) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-auth', {
        body: { password },
      });

      if (error || !data?.authorized) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          const lockDuration = Math.min(newAttempts * 5, 60) * 60000;
          setLockedUntil(Date.now() + lockDuration);
        }

        toast({
          title: "Accès refusé",
          description: `Mot de passe incorrect. Tentative ${newAttempts}/5`,
          variant: "destructive",
        });
        setPassword('');
        return;
      }

      setIsAuthorized(true);
      setAttempts(0);
      setLockedUntil(null);
      onAuthorized?.(data.token);
      
      // Auto-expire after 1 hour
      setTimeout(() => {
        setIsAuthorized(false);
        toast({
          title: "Session admin expirée",
          description: "Veuillez vous reconnecter.",
        });
      }, 3600000);

      toast({
        title: "🛡️ Accès autorisé",
        description: "Mode administrateur maître activé.",
      });
    } catch (err) {
      toast({
        title: "Erreur système",
        description: "Impossible de vérifier l'accès.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [password, attempts, lockedUntil, toast, onAuthorized]);

  if (isAuthorized) {
    return <>{children}</>;
  }

  const isLocked = lockedUntil ? Date.now() < lockedUntil : false;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-destructive/30 shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-xl">Zone Sécurisée WEZON</CardTitle>
          <p className="text-sm text-muted-foreground">
            Accès restreint — Autorisation du propriétaire requise
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLocked && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              <span>Compte verrouillé. Réessayez plus tard.</span>
            </div>
          )}
          
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type={showPassword ? 'text' : 'password'}
              placeholder="Mot de passe maître"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAuthenticate()}
              className="pl-10 pr-10"
              disabled={isLocked || isLoading}
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <Button
            onClick={handleAuthenticate}
            disabled={isLocked || isLoading || !password.trim()}
            className="w-full"
          >
            {isLoading ? 'Vérification...' : 'Authentifier'}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            🔒 Toutes les tentatives sont enregistrées et surveillées
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
