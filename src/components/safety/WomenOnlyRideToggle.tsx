import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Sparkles } from 'lucide-react';

export const WomenOnlyRideToggle = () => {
  const [enabled, setEnabled] = React.useState(false);
  const [diaspora, setDiaspora] = React.useState(false);

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from('ride_preferences').select('women_only_driver, diaspora_mode').eq('user_id', user.id).maybeSingle()
        .then(({ data }) => { if (data) { setEnabled(!!data.women_only_driver); setDiaspora(!!data.diaspora_mode); } });
    });
  }, []);

  const upsert = async (next: { women_only_driver?: boolean; diaspora_mode?: boolean }) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('ride_preferences').upsert({
      user_id: user.id,
      women_only_driver: next.women_only_driver ?? enabled,
      diaspora_mode: next.diaspora_mode ?? diaspora,
    }, { onConflict: 'user_id' });
  };

  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Préférences de trajet</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="women-only" className="flex flex-col">
            <span>Chauffeure femme uniquement</span>
            <span className="text-xs text-muted-foreground font-normal">Recommandé pour la diaspora et les voyageuses</span>
          </Label>
          <Switch id="women-only" checked={enabled} onCheckedChange={(v) => { setEnabled(v); upsert({ women_only_driver: v }); }} />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="diaspora" className="flex flex-col">
            <span>Mode diaspora</span>
            <span className="text-xs text-muted-foreground font-normal">Affichage double devise et accompagnement local</span>
          </Label>
          <Switch id="diaspora" checked={diaspora} onCheckedChange={(v) => { setDiaspora(v); upsert({ diaspora_mode: v }); }} />
        </div>
      </CardContent>
    </Card>
  );
};
