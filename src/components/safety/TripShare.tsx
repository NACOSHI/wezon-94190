import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Copy, MapPin, StopCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const TripShare = () => {
  const [active, setActive] = React.useState(false);
  const [shareUrl, setShareUrl] = React.useState<string | null>(null);
  const [destination, setDestination] = React.useState('');
  const watchId = React.useRef<number | null>(null);
  const tripId = React.useRef<string | null>(null);
  const { toast } = useToast();

  const start = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const expires = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase.from('trip_shares').insert({
      user_id: user.id,
      destination_label: destination || null,
      expires_at: expires,
      is_active: true,
    }).select('id, share_token').single();
    if (error || !data) { toast({ title: 'Erreur', description: error?.message, variant: 'destructive' }); return; }
    tripId.current = data.id;
    setShareUrl(`${window.location.origin}/trip/${data.share_token}`);
    setActive(true);

    if (navigator.geolocation) {
      watchId.current = navigator.geolocation.watchPosition(async (pos) => {
        if (!tripId.current) return;
        await supabase.from('trip_shares').update({
          current_latitude: pos.coords.latitude,
          current_longitude: pos.coords.longitude,
          last_update_at: new Date().toISOString(),
        }).eq('id', tripId.current);
      }, () => null, { enableHighAccuracy: true, maximumAge: 30000 });
    }
  };

  const stop = async () => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    if (tripId.current) await supabase.from('trip_shares').update({ is_active: false }).eq('id', tripId.current);
    tripId.current = null; watchId.current = null;
    setActive(false); setShareUrl(null);
  };

  const copy = () => {
    if (shareUrl) { navigator.clipboard.writeText(shareUrl); toast({ title: 'Lien copié' }); }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Partage de trajet en direct</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Destination (optionnel)</Label>
          <Input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Hôtel Sarakawa, Lomé" maxLength={100} />
        </div>
        <div className="flex items-center justify-between border rounded-lg p-3">
          <div className="flex items-center gap-2"><MapPin className="w-4 h-4" /><span className="text-sm">Partage actif</span></div>
          <Switch checked={active} onCheckedChange={(v) => v ? start() : stop()} />
        </div>
        {shareUrl && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Lien valable 8h. Envoyez-le à vos proches.</p>
            <div className="flex gap-2">
              <Input value={shareUrl} readOnly />
              <Button onClick={copy} variant="outline"><Copy className="w-4 h-4" /></Button>
            </div>
            <Button onClick={stop} variant="destructive" size="sm"><StopCircle className="w-4 h-4 mr-2" />Arrêter</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
