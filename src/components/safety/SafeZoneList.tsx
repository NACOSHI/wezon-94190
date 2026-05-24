import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Hospital, Building2, Hotel, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Zone {
  id: string; name: string; zone_type: string; city: string;
  latitude: number; longitude: number; phone_number: string | null;
  trust_score: number | null; open_24_7: boolean | null;
}

const ICONS: Record<string, React.ElementType> = {
  police: Shield, hospital: Hospital, embassy: Building2, hotel: Hotel, government: Building2, tourist_zone: Building2,
};

export const SafeZoneList = ({ city = 'Lomé' }: { city?: string }) => {
  const [zones, setZones] = React.useState<Zone[]>([]);
  React.useEffect(() => {
    supabase.from('safe_zones').select('*').eq('city', city).order('trust_score', { ascending: false })
      .then(({ data }) => setZones((data ?? []) as Zone[]));
  }, [city]);

  return (
    <Card>
      <CardHeader><CardTitle>Zones sûres recommandées · {city}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {zones.map(z => {
          const Icon = ICONS[z.zone_type] ?? Shield;
          return (
            <div key={z.id} className="flex items-center justify-between border rounded-lg p-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center"><Icon className="w-4 h-4 text-primary" /></div>
                <div>
                  <div className="font-medium text-sm">{z.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">{z.zone_type.replace('_',' ')}{z.open_24_7 ? ' · 24/7' : ''}</div>
                </div>
              </div>
              {z.phone_number && <Button size="sm" variant="outline" asChild><a href={`tel:${z.phone_number}`}><Phone className="w-3 h-3 mr-1" />Appeler</a></Button>}
            </div>
          );
        })}
        {zones.length === 0 && <p className="text-sm text-muted-foreground">Aucune zone référencée pour cette ville.</p>}
      </CardContent>
    </Card>
  );
};
