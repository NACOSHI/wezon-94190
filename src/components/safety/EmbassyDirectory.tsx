import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Mail, MapPin } from 'lucide-react';

const HOST_COUNTRIES = [
  { code: 'TG', label: 'Togo' }, { code: 'BJ', label: 'Bénin' }, { code: 'BF', label: 'Burkina Faso' },
  { code: 'GH', label: 'Ghana' }, { code: 'CI', label: "Côte d'Ivoire" }, { code: 'SN', label: 'Sénégal' }, { code: 'NG', label: 'Nigeria' },
];

interface Embassy {
  id: string; embassy_name: string; city: string; phone_number: string;
  emergency_phone: string | null; email: string | null; address: string | null;
  source_country: string; host_country: string;
}

export const EmbassyDirectory = () => {
  const [hostCountry, setHostCountry] = React.useState('TG');
  const [embassies, setEmbassies] = React.useState<Embassy[]>([]);

  React.useEffect(() => {
    supabase.from('embassy_directory').select('*').eq('host_country', hostCountry)
      .then(({ data }) => setEmbassies((data ?? []) as Embassy[]));
  }, [hostCountry]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Annuaire des ambassades</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={hostCountry} onValueChange={setHostCountry}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {HOST_COUNTRIES.map(c => <SelectItem key={c.code} value={c.code}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="space-y-2">
          {embassies.map(e => (
            <div key={e.id} className="border rounded-lg p-3">
              <div className="font-medium">{e.embassy_name} <span className="text-xs text-muted-foreground">({e.source_country})</span></div>
              <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{e.city}</div>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Button size="sm" variant="outline" asChild><a href={`tel:${e.phone_number}`}><Phone className="w-3 h-3 mr-1" />{e.phone_number}</a></Button>
                {e.emergency_phone && <Button size="sm" variant="destructive" asChild><a href={`tel:${e.emergency_phone}`}><Phone className="w-3 h-3 mr-1" />Urgence</a></Button>}
                {e.email && <Button size="sm" variant="ghost" asChild><a href={`mailto:${e.email}`}><Mail className="w-3 h-3 mr-1" />Email</a></Button>}
              </div>
            </div>
          ))}
          {embassies.length === 0 && <p className="text-sm text-muted-foreground">Aucune ambassade référencée pour ce pays.</p>}
        </div>
      </CardContent>
    </Card>
  );
};
