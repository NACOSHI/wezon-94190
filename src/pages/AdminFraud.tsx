import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AlertTriangle, ShieldAlert, Activity, DollarSign } from 'lucide-react';

interface Signal {
  id: string; event_type: string; event_category: string; risk_score: number;
  decision: string; features: { reasons?: string[] } & Record<string, unknown>;
  user_id: string | null; created_at: string;
}
interface PayoutReview {
  id: string; host_id: string; amount: number; currency: string;
  risk_score: number; reasons: string[]; status: string; created_at: string;
}

const AdminFraud = () => {
  const [signals, setSignals] = React.useState<Signal[]>([]);
  const [payouts, setPayouts] = React.useState<PayoutReview[]>([]);
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const { toast } = useToast();

  const load = React.useCallback(async () => {
    const { data: s } = await supabase.from('risk_signals').select('*').order('created_at', { ascending: false }).limit(100);
    setSignals((s ?? []) as Signal[]);
    const { data: p } = await supabase.from('payout_reviews').select('*').eq('status', 'pending').order('created_at', { ascending: false });
    setPayouts((p ?? []) as PayoutReview[]);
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

  const decisionColor = (d: string) =>
    d === 'block' ? 'destructive' : d === 'review' ? 'default' : d === 'challenge' ? 'secondary' : 'outline';

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-6xl space-y-6">
      <header className="flex items-center gap-3">
        <ShieldAlert className="w-6 h-6 text-primary" />
        <h1 className="text-2xl font-bold">Console anti-fraude</h1>
      </header>

      <Tabs defaultValue="signals">
        <TabsList>
          <TabsTrigger value="signals"><Activity className="w-4 h-4 mr-1" />Signaux ({signals.length})</TabsTrigger>
          <TabsTrigger value="payouts"><DollarSign className="w-4 h-4 mr-1" />Payouts ({payouts.length})</TabsTrigger>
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
      </Tabs>
    </div>
  );
};

export default AdminFraud;
