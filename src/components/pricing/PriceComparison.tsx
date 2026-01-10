import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Check, 
  X, 
  Star, 
  Shield, 
  TrendingDown,
  Crown,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface CompetitorPrice {
  name: string;
  logo?: string;
  price: number;
  currency: string;
  features: {
    name: string;
    included: boolean;
  }[];
}

interface PriceComparisonProps {
  propertyName?: string;
  wezonPrice: number;
  competitors?: CompetitorPrice[];
  currency?: string;
  nights?: number;
}

export const PriceComparison = ({ 
  propertyName = "Villa Océan",
  wezonPrice = 45000,
  currency = "FCFA",
  nights = 3,
  competitors = [
    {
      name: 'Airbnb',
      price: 52000,
      currency: 'FCFA',
      features: [
        { name: 'Frais de service', included: true },
        { name: 'Paiement mobile', included: false },
        { name: 'Support local', included: false },
        { name: 'Cashback', included: false }
      ]
    },
    {
      name: 'Booking.com',
      price: 58000,
      currency: 'FCFA',
      features: [
        { name: 'Frais de service', included: true },
        { name: 'Paiement mobile', included: false },
        { name: 'Support local', included: false },
        { name: 'Cashback', included: false }
      ]
    },
    {
      name: 'Jumia Travel',
      price: 49000,
      currency: 'FCFA',
      features: [
        { name: 'Frais de service', included: true },
        { name: 'Paiement mobile', included: true },
        { name: 'Support local', included: true },
        { name: 'Cashback', included: false }
      ]
    }
  ]
}: PriceComparisonProps) => {
  const [showDetails, setShowDetails] = useState(false);

  const wezonFeatures = [
    { name: 'Frais de service', included: true },
    { name: 'Paiement mobile', included: true },
    { name: 'Support local', included: true },
    { name: 'Cashback', included: true }
  ];

  // Calculate savings
  const avgCompetitorPrice = competitors.reduce((acc, c) => acc + c.price, 0) / competitors.length;
  const maxCompetitorPrice = Math.max(...competitors.map(c => c.price));
  const savings = maxCompetitorPrice - wezonPrice;
  const savingsPercent = Math.round((savings / maxCompetitorPrice) * 100);

  // Sort competitors by price
  const sortedCompetitors = [...competitors].sort((a, b) => a.price - b.price);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full">
              <TrendingDown className="h-5 w-5 text-green-600 dark:text-green-300" />
            </div>
            <div>
              <CardTitle className="text-lg">Comparaison des prix</CardTitle>
              <p className="text-sm text-muted-foreground">{propertyName} • {nights} nuits</p>
            </div>
          </div>
          <Badge className="bg-green-500 text-white gap-1">
            <Shield className="h-3 w-3" />
            Prix garanti
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* WEZON Price - Highlighted */}
        <div className="relative p-4 rounded-xl bg-gradient-to-r from-primary/10 to-primary/5 border-2 border-primary">
          <div className="absolute -top-3 left-4">
            <Badge className="bg-primary text-primary-foreground gap-1">
              <Crown className="h-3 w-3" />
              Meilleur prix
            </Badge>
          </div>
          
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                W
              </div>
              <div>
                <p className="font-bold text-lg">WEZON</p>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                  4.9 • Hôtes vérifiés
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">
                {wezonPrice.toLocaleString()} {currency}
              </p>
              <p className="text-sm text-green-600 font-medium">
                Économisez {savings.toLocaleString()} {currency} ({savingsPercent}%)
              </p>
            </div>
          </div>

          {/* WEZON Features */}
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-primary/20">
            {wezonFeatures.map((feature, i) => (
              <Badge key={i} variant="outline" className="bg-white/50 dark:bg-white/10 gap-1">
                <Check className="h-3 w-3 text-green-500" />
                {feature.name}
              </Badge>
            ))}
          </div>
        </div>

        {/* Toggle Details */}
        <Button 
          variant="ghost" 
          className="w-full justify-between"
          onClick={() => setShowDetails(!showDetails)}
        >
          <span>Voir les prix des concurrents</span>
          {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>

        {/* Competitor Prices */}
        {showDetails && (
          <div className="space-y-3">
            {sortedCompetitors.map((competitor, index) => {
              const priceDiff = competitor.price - wezonPrice;
              const priceDiffPercent = Math.round((priceDiff / competitor.price) * 100);
              
              return (
                <div 
                  key={competitor.name}
                  className="p-3 rounded-lg border bg-muted/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                        {competitor.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{competitor.name}</p>
                        <div className="flex gap-2 mt-1">
                          {competitor.features.slice(0, 2).map((feature, i) => (
                            <span key={i} className="text-xs text-muted-foreground flex items-center gap-0.5">
                              {feature.included ? (
                                <Check className="h-3 w-3 text-green-500" />
                              ) : (
                                <X className="h-3 w-3 text-red-400" />
                              )}
                              {feature.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-bold text-muted-foreground line-through">
                        {competitor.price.toLocaleString()} {competitor.currency}
                      </p>
                      <p className="text-xs text-red-500">
                        +{priceDiff.toLocaleString()} ({priceDiffPercent}% plus cher)
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Price Match Guarantee */}
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 dark:bg-amber-800 rounded-full shrink-0">
              <Sparkles className="h-5 w-5 text-amber-600 dark:text-amber-300" />
            </div>
            <div>
              <p className="font-bold text-sm">🏆 Garantie Meilleur Prix</p>
              <p className="text-xs text-muted-foreground mt-1">
                Trouvé moins cher ailleurs ? Nous vous remboursons la différence + 10% de crédit supplémentaire !
              </p>
              <Button variant="link" size="sm" className="p-0 h-auto mt-1 text-amber-600">
                En savoir plus <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Button className="w-full" size="lg">
          Réserver au meilleur prix
          <Check className="h-4 w-4 ml-2" />
        </Button>

        {/* Trust badges */}
        <div className="flex justify-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Paiement sécurisé
          </span>
          <span className="flex items-center gap-1">
            <Check className="h-3 w-3" />
            Annulation flexible
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default PriceComparison;
