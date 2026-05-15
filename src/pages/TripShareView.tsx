import * as React from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Clock } from 'lucide-react';
import { SEOHead } from '@/components/optimization/SEOHead';

interface Share {
  user_id: string;
  current_latitude: number | null;
  current_longitude: number | null;
  last_update_at: string | null;
  destination_label: string | null;
  expires_at: string;
  is_active: boolean;
}

const TripShareView = () => {
  const { token } = useParams<{ token: string }>();
  const [share, setShare] = React.useState<Share | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!token) return;
    const load = async () => {
      const { data } = await supabase.from('trip_shares').select('*').eq('share_token', token).maybeSingle();
      setShare(data as Share | null);
      setLoading(false);
    };
    load();
    const channel = supabase.channel(`trip_${token}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'trip_shares', filter: `share_token=eq.${token}` },
        (payload) => setShare(payload.new as Share))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [token]);

  if (loading) return <div className="p-8 text-center">Chargement…</div>;
  if (!share || !share.is_active || new Date(share.expires_at) < new Date()) {
    return <div className="p-8 text-center text-muted-foreground">Ce partage n'est plus actif.</div>;
  }

  const mapsUrl = share.current_latitude && share.current_longitude
    ? `https://www.google.com/maps?q=${share.current_latitude},${share.current_longitude}`
    : null;

  return (
    <>
    <SEOHead
      title="Trajet partagé en temps réel | Wezon"
      description="Suivez en direct la position GPS d'un voyageur Wezon partageant son trajet pour plus de sécurité."
      keywords="partage trajet, suivi GPS, sécurité voyageur"
    />
    <div className="container mx-auto p-4 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />Trajet partagé</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {share.destination_label && <div className="text-sm">Destination : <span className="font-medium">{share.destination_label}</span></div>}
          {share.current_latitude && share.current_longitude ? (
            <>
              <div className="font-mono text-sm">{share.current_latitude.toFixed(5)}, {share.current_longitude.toFixed(5)}</div>
              <a href={mapsUrl!} target="_blank" rel="noopener noreferrer" className="text-primary underline text-sm">Ouvrir dans Google Maps</a>
            </>
          ) : (
            <div className="text-sm text-muted-foreground">En attente du premier point GPS…</div>
          )}
          {share.last_update_at && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />Dernière mise à jour : {new Date(share.last_update_at).toLocaleString()}
            </div>
          )}
          <div className="text-xs text-muted-foreground">Expire : {new Date(share.expires_at).toLocaleString()}</div>
        </CardContent>
      </Card>
    </div>
    </>
  );
};

export default TripShareView;
