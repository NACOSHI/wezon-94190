import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from "@/integrations/supabase/client";
import { TOS_VERSION } from "@/lib/tos";
import type { User } from '@supabase/supabase-js';

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireTos?: boolean;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children, requireAuth = true, requireTos = true }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tosOk, setTosOk] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;

    const checkTos = async (uid: string) => {
      const { data } = await supabase
        .from("tos_acceptances")
        .select("id")
        .eq("user_id", uid)
        .eq("tos_version", TOS_VERSION)
        .maybeSingle();
      return !!data;
    };

    const handleSession = async (session: any) => {
      if (cancelled) return;
      setUser(session?.user ?? null);

      if (requireAuth && !session) {
        setLoading(false);
        navigate('/auth');
        return;
      }

      if (session && requireTos) {
        const ok = await checkTos(session.user.id);
        if (cancelled) return;
        setTosOk(ok);
        if (!ok && location.pathname !== '/accept-terms') {
          setLoading(false);
          navigate('/accept-terms', { replace: true });
          return;
        }
      } else {
        setTosOk(true);
      }
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data: { session } }) => handleSession(session));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate, requireAuth, requireTos, location.pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (requireAuth && !user) return null;
  if (requireAuth && requireTos && tosOk === false) return null;

  return <>{children}</>;
};

export default AuthGuard;
