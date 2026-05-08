import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'revoked' | 'none';

export interface VerificationRecord {
  id: string;
  property_id: string;
  status: VerificationStatus;
  verified_at: string | null;
  rejection_reason: string | null;
  updated_at: string;
}

export function useVerificationStatus(propertyId?: string | null) {
  const [data, setData] = useState<VerificationRecord | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!propertyId) return;
    let cancel = false;
    setLoading(true);
    (async () => {
      const { data: rows } = await supabase
        .from('property_verifications')
        .select('id, property_id, status, verified_at, rejection_reason, updated_at')
        .eq('property_id', propertyId)
        .order('updated_at', { ascending: false })
        .limit(1);
      if (!cancel) {
        setData((rows?.[0] as VerificationRecord) ?? null);
        setLoading(false);
      }
    })();
    return () => { cancel = true; };
  }, [propertyId]);

  return { verification: data, loading };
}

export function useVerificationStatusMap(propertyIds: string[]) {
  const [map, setMap] = useState<Record<string, VerificationRecord>>({});

  useEffect(() => {
    if (!propertyIds.length) return;
    let cancel = false;
    (async () => {
      const { data: rows } = await supabase
        .from('property_verifications')
        .select('id, property_id, status, verified_at, rejection_reason, updated_at')
        .in('property_id', propertyIds);
      if (cancel || !rows) return;
      const next: Record<string, VerificationRecord> = {};
      for (const r of rows as VerificationRecord[]) {
        const existing = next[r.property_id];
        if (!existing || new Date(r.updated_at) > new Date(existing.updated_at)) {
          next[r.property_id] = r;
        }
      }
      setMap(next);
    })();
    return () => { cancel = true; };
  }, [propertyIds.join(',')]);

  return map;
}
