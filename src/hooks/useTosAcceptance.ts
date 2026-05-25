import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { TOS_VERSION } from "@/lib/tos";

export function useTosAcceptance(userId?: string | null) {
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const check = useCallback(async (uid: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("tos_acceptances")
      .select("id")
      .eq("user_id", uid)
      .eq("tos_version", TOS_VERSION)
      .maybeSingle();
    setAccepted(!error && !!data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!userId) {
      setAccepted(null);
      setLoading(false);
      return;
    }
    check(userId);
  }, [userId, check]);

  const accept = useCallback(
    async (fullName?: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { ok: false, error: "not_authenticated" as const };
      let ip = "";
      try {
        const r = await fetch("https://api.ipify.org?format=json");
        ip = (await r.json()).ip ?? "";
      } catch { /* offline ok */ }
      const { error } = await supabase.from("tos_acceptances").insert({
        user_id: user.id,
        tos_version: TOS_VERSION,
        ip_address: ip || null,
        user_agent: navigator.userAgent.slice(0, 500),
        full_name: fullName ?? user.user_metadata?.full_name ?? null,
      });
      if (error && !error.message.includes("duplicate")) {
        return { ok: false, error: error.message };
      }
      setAccepted(true);
      return { ok: true };
    },
    []
  );

  return { accepted, loading, accept, recheck: (uid: string) => check(uid) };
}
