import * as React from 'react';
import { useDiasporaSubscription } from '@/hooks/useDiasporaSubscription';
import { TierComparisonCard } from '@/components/diaspora/TierComparisonCard';
import { ThankYouWall } from '@/components/diaspora/ThankYouWall';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Globe, Crown, ShieldCheck, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const DiasporaMembership: React.FC = () => {
  const { plans, subscription, currentPlan, isPremium, inspectionsRemaining, loading, subscribe, cancel } = useDiasporaSubscription();
  const { toast } = useToast();
  const [busy, setBusy] = React.useState(false);

  const handleSelect = async (code: string) => {
    setBusy(true);
    try {
      await subscribe(code);
      toast({ title: '✅ Adhésion activée', description: 'Bienvenue dans Wezon Diaspora ' + (code === 'premium' ? 'Premium' : 'Basic') });
    } catch (e: any) {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  const requestConcierge = async (type: 'inspection' | 'concierge' | 'priority_transfer') => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from('diaspora_concierge_requests').insert({
      user_id: user.id,
      subscription_id: subscription?.id,
      request_type: type,
      title: type === 'inspection' ? 'Demande d\'inspection propriété' : type === 'concierge' ? 'Demande concierge' : 'Transfert aéroport prioritaire',
    });
    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: '📩 Demande envoyée', description: 'Notre équipe vous contactera sous 24h.' });
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-5xl space-y-8">
      <header className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Globe className="w-6 h-6 text-primary" />
          <h1 className="text-3xl font-bold">Wezon Diaspora Membership</h1>
        </div>
        <p className="text-muted-foreground">
          La solution pensée pour les Togolais, Béninois, Ivoiriens et Sénégalais à l'étranger
        </p>
        <p className="text-xs text-amber-600 font-medium">
          Les tarifs du forfait Premium Concierge (€15–€30/mois) sont susceptibles d'être modifiés à tout moment.
        </p>
      </header>

      {subscription && currentPlan && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {isPremium && <Crown className="w-5 h-5 text-amber-500" />}
              Votre adhésion : {currentPlan.name}
              <Badge variant={subscription.status === 'active' ? 'default' : 'secondary'} className="ml-auto">
                {subscription.status}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isPremium && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Inspections restantes</p>
                    <p className="text-2xl font-bold">{inspectionsRemaining}/{currentPlan.inspections_per_year}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">Renouvellement</p>
                    <p className="text-sm font-medium">
                      {subscription.current_period_end
                        ? new Date(subscription.current_period_end).toLocaleDateString('fr-FR')
                        : '—'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-xs text-muted-foreground">WhatsApp Concierge</p>
                    <p className="text-sm font-medium">+228 9X XX XX XX</p>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => requestConcierge('inspection')} disabled={inspectionsRemaining === 0}>
                    <ShieldCheck className="w-4 h-4 mr-1" /> Demander une inspection
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => requestConcierge('concierge')}>
                    <MessageCircle className="w-4 h-4 mr-1" /> Contact concierge
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => requestConcierge('priority_transfer')}>
                    Transfert prioritaire
                  </Button>
                </div>
                {!subscription.cancel_at_period_end && (
                  <Button size="sm" variant="ghost" onClick={cancel}>
                    Annuler le renouvellement
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      <section>
        <h2 className="text-xl font-semibold mb-4">Choisir une formule</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {plans.map(p => (
            <TierComparisonCard
              key={p.code}
              plan={p}
              isCurrent={subscription?.plan_code === p.code}
              onSelect={() => handleSelect(p.code)}
              loading={busy || loading}
            />
          ))}
        </div>
      </section>

      <ThankYouWall />
    </div>
  );
};

export default DiasporaMembership;
