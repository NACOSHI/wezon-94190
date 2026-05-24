import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';

export default function InventoryTracker({ hostId }: { hostId: string }) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('property_inventory').select('*').eq('host_id', hostId).then(({ data }) => setItems(data || []));
  }, [hostId]);

  const lowStock = items.filter((i) => i.quantity <= i.threshold);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          Inventaire
          {lowStock.length > 0 && <Badge variant="destructive" className="ml-auto">{lowStock.length} bas</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 && <p className="text-sm text-muted-foreground">Aucun article suivi.</p>}
        <div className="space-y-1">
          {items.map((i) => (
            <div key={i.id} className="flex justify-between text-sm py-1 border-b last:border-0">
              <span>{i.item_name}</span>
              <span className={i.quantity <= i.threshold ? 'text-destructive font-medium flex items-center gap-1' : ''}>
                {i.quantity <= i.threshold && <AlertTriangle className="h-3 w-3" />}
                {i.quantity} {i.unit}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
