import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { useCountry } from '@/contexts/CountryContext';

export default function LocalDishDiscovery() {
  const [dishes, setDishes] = useState<any[]>([]);
  const [recs, setRecs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { selectedCountry } = useCountry();

  useEffect(() => {
    supabase.from('local_dishes').select('*').eq('country', selectedCountry?.code || 'TG').limit(20).then(({ data }) => setDishes(data || []));
  }, [selectedCountry]);

  const getRecs = async () => {
    setLoading(true);
    const { data } = await supabase.functions.invoke('food-recommend', {
      body: { country: selectedCountry?.code || 'TG', query: 'popular local dishes' },
    });
    setRecs(data?.recommendations || []);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Plats locaux</h3>
        <Button size="sm" variant="outline" onClick={getRecs} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
          IA recommande
        </Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {(recs.length ? recs : dishes).map((d) => (
          <Card key={d.id}>
            <CardContent className="p-3">
              <div className="font-medium text-sm">{d.name}</div>
              <div className="text-xs text-muted-foreground">{d.region}</div>
              <div className="flex gap-1 mt-2 flex-wrap">
                {d.is_vegetarian && <Badge variant="secondary" className="text-[10px]">Végé</Badge>}
                {d.is_spicy && <Badge variant="outline" className="text-[10px]">Épicé</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
