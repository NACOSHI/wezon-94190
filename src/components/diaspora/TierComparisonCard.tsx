import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Sparkles } from 'lucide-react';
import type { DiasporaPlan } from '@/hooks/useDiasporaSubscription';

interface Props {
  plan: DiasporaPlan;
  isCurrent: boolean;
  onSelect: () => void;
  loading?: boolean;
}

export const TierComparisonCard: React.FC<Props> = ({ plan, isCurrent, onSelect, loading }) => {
  const isPremium = plan.code === 'premium';
  return (
    <Card className={`relative overflow-hidden ${isPremium ? 'border-primary shadow-lg' : ''}`}>
      {isPremium && (
        <div className="absolute top-0 right-0">
          <Badge className="rounded-none rounded-bl-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
            <Crown className="w-3 h-3 mr-1" /> Recommandé
          </Badge>
        </div>
      )}
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isPremium ? <Sparkles className="w-5 h-5 text-amber-500" /> : null}
          {plan.name}
        </CardTitle>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
        <div className="flex items-baseline gap-1 pt-2">
          <span className="text-3xl font-bold">€{plan.price_eur}</span>
          {plan.price_eur > 0 && <span className="text-sm text-muted-foreground">/mois</span>}
        </div>
        {plan.price_xof > 0 && (
          <p className="text-xs text-muted-foreground">{plan.price_xof.toLocaleString()} FCFA / mois</p>
        )}
        {isPremium && (
          <p className="text-xs text-amber-600 font-medium mt-1">
            Tarif sujet à modification à tout moment
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {plan.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
        <Button
          onClick={onSelect}
          disabled={isCurrent || loading}
          variant={isPremium ? 'default' : 'outline'}
          className="w-full"
        >
          {isCurrent ? 'Votre formule actuelle' : isPremium ? 'Passer Premium' : 'Choisir Basic'}
        </Button>
      </CardContent>
    </Card>
  );
};
