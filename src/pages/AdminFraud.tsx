import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, ShieldAlert, Activity, DollarSign, TrendingUp, RefreshCw } from 'lucide-react';

interface Signal {
  id: string; event_type: string; event_category: string; risk_score: number;
  decision: string; features: { reasons?: string[] } & Record<string, unknown>;
  user_id: string | null; created_at: string;
}
interface PayoutReview {
  id: string; host_id: string; amount: number; currency: string;
  risk_score: number; reasons: string[]; status: string; created_at: string;
}
interface PricingAlert {
  id: string; property_id: string; host_id: string | null;
  city: string | null; property_type: string | null;
  current_price: number; baseline_mean: number; baseline_stddev: number;
  z_score: number; severity: 'info' | 'warn' | 'block'; status: string;
  created_at: string;
}

const AdminFraud = () => {
  const [signals, setSignals] = React.useState<Signal[]>([]);
  const [payouts, setPayouts] = React.useState<PayoutReview[]>([]);
  const [pricingAlerts, setPricingAlerts] = React.useState<PricingAlert[]>([]);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [running, setRunning] = React.useState(false);
  const { toast } = useToast();

  const load = React.useCallback(async () => {
    const { data: s } = await supabase.from('risk_signals').select('*').order('created_at', { ascending: false }).limit(100);
    setSignals((s ?? []) as Signal[]);
    const { data: p } = await supabase.from('payout_reviews').select('*').eq('status', 'pending').order('created_at', { ascending: false });
    setPayouts((p ?? []) as PayoutReview[]);
    const { data: pa } = await supabase.from('pricing_alerts').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(100);
    setPricingAlerts((pa ?? []) as PricingAlert[]);
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const decide = async (id: string, status: 'approved' | 'rejected') => {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('payout_reviews').update({
      status, reviewer_id: user?.id ?? null, reviewer_notes: notes[id] ?? null, decided_at: new Date().toISOString(),
    }).eq('id', id);
    toast({ title: `Payout ${status}` });
    load();
  };

  const resolveAlert = async (id: string, action: 'dismissed' | 'resolved') => {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('pricing_alerts').update({
      status: action,
      reviewer_id: user?.id ?? null,
      reviewer_notes: notes[id] ?? null,
      resolved_at: new Date().toISOString(),
    }).eq('id', id);
    toast({ title: `Alerte ${action === 'resolved' ? 'résolue' : 'ignorée'}` });
    load();
  };

  const runSweep = async () => {
    setRunning(true);
    try {
      await supabase.functions.invoke('pricing-anomaly', { body: { refresh_baselines: true } });
      const { data } = await supabase.functions.invoke('pricing-anomaly', { body: {} });
      toast({ title: 'Sweep terminé', description: `${data?.checked ?? 0} listings vérifiés, ${data?.alerts ?? 0} alertes créées` });
      load();
    } catch (e) {
      toast({ title: 'Sweep échoué', variant: 'destructive' });
    } finally {
      setRunning(false);
    }
  };

  const decisionColor = (d: string) =>
    d === 'block' ? 'destructive' : d === 'review' ? 'default' : d === 'challenge' ? 'secondary' : 'outline';

  const sevColor = (s: string) =>
    s === 'block' ? 'destructive' : s === 'warn' ? 'default' : 'secondary';

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl space-y-6">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Console anti-fraude</h1>
        </div>
        <Button onClick={runSweep} disabled={running} size="sm" variant="outline">
          <RefreshCw className={`w-4 h-4 mr-2 ${running ? 'animate-spin' : ''}`} />
          Recalculer prix
        </Button>
      </header>

      <Tabs defaultValue="signals">
        <TabsList>
          <TabsTrigger value="signals"><Activity className="w-4 h-4 mr-1" />Signaux ({signals.length})</TabsTrigger>
          <TabsTrigger value="payouts"><DollarSign className="w-4 h-4 mr-1" />Payouts ({payouts.length})</TabsTrigger>
          <TabsTrigger value="pricing"><TrendingUp className="w-4 h-4 mr-1" />Prix outliers ({pricingAlerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="signals" className="space-y-2">
          {signals.map(s => (
            <Card key={s.id}>
              <CardContent className="pt-4 flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={decisionColor(s.decision) as any}>{s.decision}</Badge>
                    <span className="font-mono text-xs">{s.event_category} · {s.event_type}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleString()}</div>
                  {s.features?.reasons && s.features.reasons.length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-1">
                      {s.features.reasons.map((r, i) => <Badge key={i} variant="outline" className="text-xs">{r}</Badge>)}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{s.risk_score}</div>
                  <div className="text-xs text-muted-foreground">/ 100</div>
                </div>
              </CardContent>
            </Card>
          ))}
          {signals.length === 0 && <p className="text-sm text-muted-foreground">Aucun signal.</p>}
        </TabsContent>

        <TabsContent value="payouts" className="space-y-2">
          {payouts.map(p => (
            <Card key={p.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center justify-between">
                  <span>{p.amount.toLocaleString()} {p.currency}</span>
                  <Badge variant="destructive">Score {p.risk_score}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-xs text-muted-foreground">Host {p.host_id} · {new Date(p.created_at).toLocaleString()}</div>
                <div className="flex gap-1 flex-wrap">
                  {p.reasons.map((r, i) => <Badge key={i} variant="outline" className="text-xs">{r}</Badge>)}
                </div>
                <Textarea placeholder="Note de revue…" value={notes[p.id] ?? ''} onChange={e => setNotes({ ...notes, [p.id]: e.target.value })} rows={2} maxLength={500} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => decide(p.id, 'approved')}>Approuver</Button>
                  <Button size="sm" variant="destructive" onClick={() => decide(p.id, 'rejected')}>Rejeter</Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {payouts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Aucun payout en attente.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="pricing" className="space-y-2">
          {pricingAlerts.map(a => {
            const ratio = Number(a.current_price) / Math.max(Number(a.baseline_mean), 1);
            return (
              <Card key={a.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center justify-between">
                    <span className="font-mono text-sm">{a.city ?? '—'} · {a.property_type ?? '—'}</span>
                    <Badge variant={sevColor(a.severity) as any}>{a.severity} · z={a.z_score}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm">
                    Prix: <strong>{Number(a.current_price).toLocaleString()} XOF</strong>{' '}
                    vs moyenne <strong>{Number(a.baseline_mean).toLocaleString()} XOF</strong>{' '}
                    (<strong>{ratio.toFixed(1)}×</strong>)
                  </div>
                  <div className="text-xs text-muted-foreground">Property {a.property_id} · {new Date(a.created_at).toLocaleString()}</div>
                  <Textarea placeholder="Note…" value={notes[a.id] ?? ''} onChange={e => setNotes({ ...notes, [a.id]: e.target.value })} rows={2} maxLength={500} />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => resolveAlert(a.id, 'resolved')}>Marquer résolu</Button>
                    <Button size="sm" variant="outline" onClick={() => resolveAlert(a.id, 'dismissed')}>Ignorer</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {pricingAlerts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Aucune alerte de prix. Lancez un sweep pour analyser.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminFraud;
