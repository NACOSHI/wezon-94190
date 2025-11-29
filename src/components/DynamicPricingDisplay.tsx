import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Calendar, Sun, Zap, Clock, CalendarCheck } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface NightlyPrice {
  date: string;
  price: number;
  factors: string[];
}

interface PriceBreakdown {
  basePrice: number;
  calculatedPrice: number;
  nightlyPrices: NightlyPrice[];
  totalPrice: number;
  savings: number;
  factors: {
    seasonal: number;
    weekend: number;
    demand: number;
    events: number;
    lastMinute: number;
    advanceBooking: number;
  };
  appliedEvents: Array<{
    name: string;
    multiplier: number;
  }>;
}

interface DynamicPricingDisplayProps {
  priceBreakdown: PriceBreakdown | null;
  isLoading?: boolean;
  showDetails?: boolean;
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
};

const getFactorIcon = (factor: string) => {
  if (factor === 'weekend') return <Sun className="h-3 w-3" />;
  if (factor.startsWith('season')) return <Calendar className="h-3 w-3" />;
  if (factor.startsWith('event')) return <Zap className="h-3 w-3" />;
  if (factor === 'high-demand') return <TrendingUp className="h-3 w-3" />;
  if (factor === 'last-minute') return <Clock className="h-3 w-3" />;
  if (factor === 'advance-booking') return <CalendarCheck className="h-3 w-3" />;
  return null;
};

const getFactorLabel = (factor: string) => {
  if (factor === 'weekend') return 'Weekend';
  if (factor.startsWith('season:')) return factor.replace('season:', '');
  if (factor.startsWith('event:')) return factor.replace('event:', '');
  if (factor === 'high-demand') return 'High Demand';
  if (factor === 'last-minute') return 'Last Minute';
  if (factor === 'advance-booking') return 'Early Bird';
  return factor;
};

export const DynamicPricingDisplay: React.FC<DynamicPricingDisplayProps> = ({
  priceBreakdown,
  isLoading,
  showDetails = true,
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!priceBreakdown) return null;

  const hasSavings = priceBreakdown.savings > 0;
  const hasIncrease = priceBreakdown.savings < 0;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5 pb-4">
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg">Dynamic Pricing</span>
          {hasSavings && (
            <Badge variant="secondary" className="bg-green-500/10 text-green-600">
              <TrendingDown className="h-3 w-3 mr-1" />
              Save {formatCurrency(priceBreakdown.savings)}
            </Badge>
          )}
          {hasIncrease && (
            <Badge variant="secondary" className="bg-orange-500/10 text-orange-600">
              <TrendingUp className="h-3 w-3 mr-1" />
              +{formatCurrency(Math.abs(priceBreakdown.savings))}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="pt-4 space-y-4">
        {/* Total Price */}
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-3xl font-bold text-foreground">
              {formatCurrency(priceBreakdown.totalPrice)}
            </span>
            <span className="text-muted-foreground ml-2">
              total for {priceBreakdown.nightlyPrices.length} nights
            </span>
          </div>
          <div className="text-right">
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(priceBreakdown.basePrice * priceBreakdown.nightlyPrices.length)}
            </span>
            <p className="text-xs text-muted-foreground">base price</p>
          </div>
        </div>

        {/* Applied Events */}
        {priceBreakdown.appliedEvents.length > 0 && (
          <div className="bg-orange-50 dark:bg-orange-950/20 rounded-lg p-3">
            <p className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-2">
              Local Events Affecting Price
            </p>
            <div className="flex flex-wrap gap-2">
              {priceBreakdown.appliedEvents.map((event, idx) => (
                <Badge key={idx} variant="outline" className="bg-orange-100 dark:bg-orange-900/30">
                  <Zap className="h-3 w-3 mr-1 text-orange-600" />
                  {event.name} (+{Math.round((event.multiplier - 1) * 100)}%)
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Nightly Breakdown */}
        {showDetails && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Nightly Breakdown</p>
            <div className="max-h-48 overflow-y-auto space-y-1">
              {priceBreakdown.nightlyPrices.map((night, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{formatDate(night.date)}</span>
                    <div className="flex gap-1">
                      {night.factors.map((factor, fIdx) => (
                        <Badge
                          key={fIdx}
                          variant="outline"
                          className="text-xs py-0 px-1.5 h-5"
                        >
                          {getFactorIcon(factor)}
                          <span className="ml-1">{getFactorLabel(factor)}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <span className="font-semibold">{formatCurrency(night.price)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Price Factors Summary */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t">
          {priceBreakdown.factors.weekend !== 0 && (
            <div className="text-center p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <Sun className="h-4 w-4 mx-auto text-blue-500" />
              <p className="text-xs text-muted-foreground">Weekend</p>
              <p className="text-sm font-medium text-blue-600">
                {priceBreakdown.factors.weekend > 0 ? '+' : ''}
                {Math.round(priceBreakdown.factors.weekend * 100)}%
              </p>
            </div>
          )}
          {priceBreakdown.factors.seasonal !== 0 && (
            <div className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-950/20">
              <Calendar className="h-4 w-4 mx-auto text-green-500" />
              <p className="text-xs text-muted-foreground">Seasonal</p>
              <p className="text-sm font-medium text-green-600">
                {priceBreakdown.factors.seasonal > 0 ? '+' : ''}
                {Math.round(priceBreakdown.factors.seasonal * 100)}%
              </p>
            </div>
          )}
          {priceBreakdown.factors.demand !== 0 && (
            <div className="text-center p-2 rounded-lg bg-red-50 dark:bg-red-950/20">
              <TrendingUp className="h-4 w-4 mx-auto text-red-500" />
              <p className="text-xs text-muted-foreground">Demand</p>
              <p className="text-sm font-medium text-red-600">
                {priceBreakdown.factors.demand > 0 ? '+' : ''}
                {Math.round(priceBreakdown.factors.demand * 100)}%
              </p>
            </div>
          )}
          {priceBreakdown.factors.lastMinute !== 0 && (
            <div className="text-center p-2 rounded-lg bg-purple-50 dark:bg-purple-950/20">
              <Clock className="h-4 w-4 mx-auto text-purple-500" />
              <p className="text-xs text-muted-foreground">Last Min</p>
              <p className="text-sm font-medium text-purple-600">
                {Math.round(priceBreakdown.factors.lastMinute * 100)}%
              </p>
            </div>
          )}
          {priceBreakdown.factors.advanceBooking !== 0 && (
            <div className="text-center p-2 rounded-lg bg-teal-50 dark:bg-teal-950/20">
              <CalendarCheck className="h-4 w-4 mx-auto text-teal-500" />
              <p className="text-xs text-muted-foreground">Early Bird</p>
              <p className="text-sm font-medium text-teal-600">
                {Math.round(priceBreakdown.factors.advanceBooking * 100)}%
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default DynamicPricingDisplay;
