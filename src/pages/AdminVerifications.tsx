import React, { useEffect, useMemo, useState } from 'react';
import { CompactLayout } from '@/components/CompactLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, MapPin, Camera, Hash, Clock, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { VerificationStatusBadge } from '@/components/VerificationStatusBadge';
import type { VerificationStatus } from '@/hooks/useVerificationStatus';

interface Verification {
  id: string;
  property_id: string;
  agent_id: string;
  status: VerificationStatus;
  verification_type: string;
  scheduled_date: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

interface Proof {
  id: string;
  property_id: string;
  agent_id: string;
  verification_id: string | null;
  photo_url: string;
  photo_hash: string;
  bundle_hash: string;
  latitude: number;
  longitude: number;
  captured_at: string;
  device_metadata: any;
  created_at: string;
}

const AdminVerifications: React.FC = () => {
  const { toast } = useToast();
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [propertyTitles, setPropertyTitles] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasonDraft, setReasonDraft] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    const [vRes, pRes] = await Promise.all([
      supabase.from('property_verifications').select('*').order('updated_at', { ascending: false }),
      supabase.from('proof_of_presence').select('*').order('captured_at', { ascending: false }),
    ]);
    const vs = (vRes.data || []) as Verification[];
    const ps = (pRes.data || []) as Proof[];
    setVerifications(vs);
    setProofs(ps);
    const ids = Array.from(new Set([...vs.map(v => v.property_id), ...ps.map(p => p.property_id)]));
    if (ids.length) {
      const { data: props } = await supabase.from('properties').select('id, title').in('id', ids);
      const t: Record<string, string> = {};
      (props || []).forEach((p: any) => { t[p.id] = p.title; });
      setPropertyTitles(t);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const proofsByProperty = useMemo(() => {
    const m: Record<string, Proof[]> = {};
    for (const p of proofs) (m[p.property_id] ||= []).push(p);
    return m;
  }, [proofs]);

  const updateStatus = async (v: Verification, status: VerificationStatus) => {
    setBusyId(v.id);
    const patch: any = { status, updated_at: new Date().toISOString() };
    if (status === 'verified') patch.verified_at = new Date().toISOString();
    if (status === 'rejected') patch.rejection_reason = reasonDraft[v.id] || 'Rejected by admin';
    const { error } = await supabase.from('property_verifications').update(patch).eq('id', v.id);
    setBusyId(null);
    if (error) { toast({ title: 'Update failed', description: error.message, variant: 'destructive' }); return; }
    toast({ title: `Marked ${status}`, description: propertyTitles[v.property_id] || v.property_id });
    load();
  };

  const filterByStatus = (s: VerificationStatus | 'all') =>
    s === 'all' ? verifications : verifications.filter(v => v.status === s);

  const renderCard = (v: Verification) => {
    const evidence = proofsByProperty[v.property_id] || [];
    return (
      <Card key={v.id} className="overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <CardTitle className="text-base">{propertyTitles[v.property_id] || v.property_id}</CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Agent: <span className="font-mono">{v.agent_id.slice(0, 8)}…</span> · Type: {v.verification_type}
              </p>
            </div>
            <VerificationStatusBadge
              status={v.status}
              rejectionReason={v.rejection_reason}
              verifiedAt={v.verified_at}
              size="md"
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Collapsible>
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="w-full justify-between">
                <span className="flex items-center gap-2">
                  <Camera className="h-3.5 w-3.5" />
                  Evidence timeline ({evidence.length})
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-3 space-y-2">
              {evidence.length === 0 && (
                <p className="text-xs text-muted-foreground italic">No proof bundles submitted for this property yet.</p>
              )}
              {evidence.map(p => (
                <div key={p.id} className="border rounded-md p-3 bg-muted/30 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(p.captured_at).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {Number(p.latitude).toFixed(4)}, {Number(p.longitude).toFixed(4)}
                    </span>
                  </div>
                  {p.photo_url && (
                    <img
                      src={p.photo_url}
                      alt="Proof of presence"
                      className="w-full max-h-48 object-cover rounded"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                  <div className="text-[10px] font-mono text-muted-foreground space-y-0.5">
                    <div className="flex items-center gap-1"><Hash className="h-2.5 w-2.5" />photo: {p.photo_hash.slice(0, 32)}…</div>
                    <div className="flex items-center gap-1"><Hash className="h-2.5 w-2.5" />bundle: {p.bundle_hash.slice(0, 32)}…</div>
                  </div>
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>

          {v.status === 'pending' && (
            <div className="space-y-2 pt-2 border-t">
              <Textarea
                placeholder="Rejection reason (required if rejecting)"
                value={reasonDraft[v.id] || ''}
                onChange={(e) => setReasonDraft(s => ({ ...s, [v.id]: e.target.value }))}
                rows={2}
                className="text-sm"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => updateStatus(v, 'verified')}
                  disabled={busyId === v.id}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  {busyId === v.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5 mr-1" />}
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => updateStatus(v, 'rejected')}
                  disabled={busyId === v.id || !(reasonDraft[v.id] || '').trim()}
                  className="flex-1"
                >
                  <XCircle className="h-3.5 w-3.5 mr-1" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <CompactLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </CompactLayout>
    );
  }

  return (
    <CompactLayout>
      <div className="container mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Proof-of-Presence Console</h1>
          <p className="text-muted-foreground text-sm">Approve or reject agent verification bundles. Each evidence bundle is hash-signed.</p>
        </div>

        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending ({filterByStatus('pending').length})</TabsTrigger>
            <TabsTrigger value="verified">Verified ({filterByStatus('verified').length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({filterByStatus('rejected').length})</TabsTrigger>
            <TabsTrigger value="all">All ({verifications.length})</TabsTrigger>
          </TabsList>
          {(['pending', 'verified', 'rejected', 'all'] as const).map(tab => (
            <TabsContent key={tab} value={tab} className="space-y-4 mt-4">
              {filterByStatus(tab).length === 0 ? (
                <Card><CardContent className="p-8 text-center text-muted-foreground">No {tab} verifications.</CardContent></Card>
              ) : (
                filterByStatus(tab).map(renderCard)
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </CompactLayout>
  );
};

export default AdminVerifications;
