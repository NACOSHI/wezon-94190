import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Check, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function PricingSuggestions({ hostId }: { hostId: string }) {
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    supabase
      .from('pricing_suggestions')
      .select('*')
      .eq('host_id', hostId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .then(({ data }) => setSuggestions(data || []));
  }, [hostId]);

  const act = async (id: string, status: 'accepted' | 'dismissed') => {
    await supabase.from('pricing_suggestions').update({ status, acted_at: new Date().toISOString() }).eq('id', id);
    setSuggestions((s) => s.filter((x) => x.id !== id));
    toast({ title: status === 'accepted' ? 'Applied' : 'Dismissed' });
  };

  if (!suggestions.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Smart pricing suggestions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {suggestions.map((s) => {
          const up = s.suggested_price > s.current_price;
          return (
            <div key={s.id} className="flex items-center justify-between gap-2 p-2 rounded border">
              <div className="flex items-center gap-2 text-sm">
                {up ? <TrendingUp className="h-4 w-4 text-emerald-600" /> : <TrendingDown className="h-4 w-4 text-orange-600" />}
                <div>
                  <div className="font-medium">{s.current_price} → {s.suggested_price} XOF</div>
                  <div className="text-xs text-muted-foreground">{s.reason}</div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" onClick={() => act(s.id, 'accepted')}><Check className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => act(s.id, 'dismissed')}><X className="h-4 w-4" /></Button>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
