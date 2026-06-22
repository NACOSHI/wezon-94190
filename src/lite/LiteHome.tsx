import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Car, UtensilsCrossed, Sparkles, Shield } from 'lucide-react';
import { LiteLayout } from './LiteLayout';

const tiles = [
  { label: 'Logements', icon: Building, path: '/lite/properties' },
  { label: 'Voitures', icon: Car, path: '/lite/cars' },
  { label: 'Restaurants', icon: UtensilsCrossed, path: '/lite/restaurants' },
  { label: 'Ménage', icon: Sparkles, path: '/lite/cleaning' },
];

const LiteHome = () => (
  <LiteLayout title="Wezon Lite" showBack={false}>
    <p className="text-sm text-muted-foreground mb-4">
      Version allégée — fonctionne avec une connexion faible.
    </p>
    <div className="grid grid-cols-2 gap-3 mb-6">
      {tiles.map((t) => (
        <Link
          key={t.path}
          to={t.path}
          className="rounded-2xl border border-border bg-card p-5 flex flex-col items-start gap-3 active:scale-[0.98] transition-transform"
        >
          <div className="w-11 h-11 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
            <t.icon className="h-5 w-5" />
          </div>
          <span className="text-sm font-semibold">{t.label}</span>
        </Link>
      ))}
    </div>
    <div className="rounded-xl border border-border bg-muted/30 p-3 flex items-start gap-2 text-xs text-muted-foreground">
      <Shield className="h-4 w-4 text-primary shrink-0 mt-0.5" />
      <p>Réservations sécurisées. Paiement Mixx by YAS, FLOOZ ou Stripe.</p>
    </div>
  </LiteLayout>
);

export default LiteHome;
