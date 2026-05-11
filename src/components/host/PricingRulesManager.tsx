import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Settings, 
  Calendar as CalendarIcon, 
  TrendingUp, 
  Percent,
  Plus,
  Trash2,
  Save,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { PricingAnomalyNudge } from './PricingAnomalyNudge';

interface PricingRule {
  id?: string;
  property_id: string;
  base_price: number;
  min_price: number;
  max_price: number;
  weekend_multiplier: number;
  last_minute_discount: number;
  advance_booking_discount: number;
  occupancy_boost_threshold: number;
  occupancy_boost_multiplier: number;
  is_active: boolean;
}

interface SeasonalAdjustment {
  id?: string;
  property_id: string;
  name: string;
  start_date: string;
  end_date: string;
  price_multiplier: number;
  is_recurring: boolean;
}

interface PricingRulesManagerProps {
  propertyId: string;
  currentPrice: number;
}

export const PricingRulesManager: React.FC<PricingRulesManagerProps> = ({
  propertyId,
  currentPrice,
}) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [pricingRule, setPricingRule] = useState<PricingRule>({
    property_id: propertyId,
    base_price: currentPrice,
    min_price: currentPrice * 0.7,
    max_price: currentPrice * 2,
    weekend_multiplier: 1.2,
    last_minute_discount: 10,
    advance_booking_discount: 5,
    occupancy_boost_threshold: 70,
    occupancy_boost_multiplier: 1.15,
    is_active: true,
  });

  const [seasonalAdjustments, setSeasonalAdjustments] = useState<SeasonalAdjustment[]>([]);
  const [newSeason, setNewSeason] = useState<Partial<SeasonalAdjustment>>({
    name: '',
    price_multiplier: 1.2,
    is_recurring: true,
  });
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  useEffect(() => {
    loadPricingData();
  }, [propertyId]);

  const loadPricingData = async () => {
    setIsLoading(true);
    try {
      // Load pricing rules
      const { data: rules } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('property_id', propertyId)
        .single();

      if (rules) {
        setPricingRule(rules as PricingRule);
      }

      // Load seasonal adjustments
      const { data: seasons } = await supabase
        .from('seasonal_adjustments')
        .select('*')
        .eq('property_id', propertyId)
        .order('start_date');

      if (seasons) {
        setSeasonalAdjustments(seasons as SeasonalAdjustment[]);
      }
    } catch (error) {
      console.error('Error loading pricing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const savePricingRule = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('pricing_rules')
        .upsert({
          ...pricingRule,
          property_id: propertyId,
        });

      if (error) throw error;

      toast({
        title: 'Pricing Rules Saved',
        description: 'Your dynamic pricing settings have been updated.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save pricing rules.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const addSeasonalAdjustment = async () => {
    if (!newSeason.name || !startDate || !endDate) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields for the seasonal adjustment.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('seasonal_adjustments')
        .insert({
          property_id: propertyId,
          name: newSeason.name,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          price_multiplier: newSeason.price_multiplier || 1.2,
          is_recurring: newSeason.is_recurring || false,
        })
        .select()
        .single();

      if (error) throw error;

      setSeasonalAdjustments([...seasonalAdjustments, data as SeasonalAdjustment]);
      setNewSeason({ name: '', price_multiplier: 1.2, is_recurring: true });
      setStartDate(undefined);
      setEndDate(undefined);

      toast({
        title: 'Season Added',
        description: `"${newSeason.name}" has been added to your pricing.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add seasonal adjustment.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSeasonalAdjustment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('seasonal_adjustments')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setSeasonalAdjustments(seasonalAdjustments.filter(s => s.id !== id));
      toast({
        title: 'Season Removed',
        description: 'Seasonal adjustment has been deleted.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete seasonal adjustment.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <PricingAnomalyNudge propertyId={propertyId} />
      <Tabs defaultValue="rules" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rules" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Pricing Rules
          </TabsTrigger>
          <TabsTrigger value="seasons" className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4" />
            Seasons
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Dynamic Pricing Engine
              </CardTitle>
              <CardDescription>
                Configure automatic price adjustments based on demand and timing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Price Bounds */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Base Price (XOF)</Label>
                  <Input
                    type="number"
                    value={pricingRule.base_price}
                    onChange={(e) => setPricingRule({
                      ...pricingRule,
                      base_price: parseFloat(e.target.value) || 0,
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Min Price (XOF)</Label>
                  <Input
                    type="number"
                    value={pricingRule.min_price}
                    onChange={(e) => setPricingRule({
                      ...pricingRule,
                      min_price: parseFloat(e.target.value) || 0,
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Price (XOF)</Label>
                  <Input
                    type="number"
                    value={pricingRule.max_price}
                    onChange={(e) => setPricingRule({
                      ...pricingRule,
                      max_price: parseFloat(e.target.value) || 0,
                    })}
                  />
                </div>
              </div>

              {/* Weekend Multiplier */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Weekend Price Boost</Label>
                  <Badge variant="secondary">
                    +{Math.round((pricingRule.weekend_multiplier - 1) * 100)}%
                  </Badge>
                </div>
                <Slider
                  value={[pricingRule.weekend_multiplier * 100]}
                  onValueChange={([value]) => setPricingRule({
                    ...pricingRule,
                    weekend_multiplier: value / 100,
                  })}
                  min={100}
                  max={200}
                  step={5}
                />
                <p className="text-xs text-muted-foreground">
                  Prices automatically increase on Friday and Saturday nights
                </p>
              </div>

              {/* Demand-Based Pricing */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>High Demand Boost</Label>
                  <Badge variant="secondary">
                    +{Math.round((pricingRule.occupancy_boost_multiplier - 1) * 100)}% when {pricingRule.occupancy_boost_threshold}%+ booked
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">Threshold (%)</Label>
                    <Slider
                      value={[pricingRule.occupancy_boost_threshold]}
                      onValueChange={([value]) => setPricingRule({
                        ...pricingRule,
                        occupancy_boost_threshold: value,
                      })}
                      min={50}
                      max={90}
                      step={5}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Multiplier</Label>
                    <Slider
                      value={[pricingRule.occupancy_boost_multiplier * 100]}
                      onValueChange={([value]) => setPricingRule({
                        ...pricingRule,
                        occupancy_boost_multiplier: value / 100,
                      })}
                      min={100}
                      max={150}
                      step={5}
                    />
                  </div>
                </div>
              </div>

              {/* Discounts */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Last Minute Discount</Label>
                    <Badge variant="outline" className="text-green-600">
                      -{pricingRule.last_minute_discount}%
                    </Badge>
                  </div>
                  <Slider
                    value={[pricingRule.last_minute_discount]}
                    onValueChange={([value]) => setPricingRule({
                      ...pricingRule,
                      last_minute_discount: value,
                    })}
                    min={0}
                    max={30}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Applies to bookings within 48 hours
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Early Bird Discount</Label>
                    <Badge variant="outline" className="text-green-600">
                      -{pricingRule.advance_booking_discount}%
                    </Badge>
                  </div>
                  <Slider
                    value={[pricingRule.advance_booking_discount]}
                    onValueChange={([value]) => setPricingRule({
                      ...pricingRule,
                      advance_booking_discount: value,
                    })}
                    min={0}
                    max={20}
                    step={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    Applies to bookings 30+ days ahead
                  </p>
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <Label>Enable Dynamic Pricing</Label>
                  <p className="text-xs text-muted-foreground">
                    Turn off to use fixed base price
                  </p>
                </div>
                <Switch
                  checked={pricingRule.is_active}
                  onCheckedChange={(checked) => setPricingRule({
                    ...pricingRule,
                    is_active: checked,
                  })}
                />
              </div>

              <Button onClick={savePricingRule} disabled={isSaving} className="w-full">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Pricing Rules
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seasons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Seasonal Adjustments
              </CardTitle>
              <CardDescription>
                Set price multipliers for specific periods like holidays or peak seasons
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Existing Seasons */}
              {seasonalAdjustments.length > 0 && (
                <div className="space-y-2">
                  {seasonalAdjustments.map((season) => (
                    <div
                      key={season.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{season.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(season.start_date), 'MMM d')} - {format(new Date(season.end_date), 'MMM d')}
                          {season.is_recurring && ' (yearly)'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={season.price_multiplier > 1 ? 'default' : 'secondary'}>
                          {season.price_multiplier > 1 ? '+' : ''}
                          {Math.round((season.price_multiplier - 1) * 100)}%
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => season.id && deleteSeasonalAdjustment(season.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add New Season */}
              <div className="border rounded-lg p-4 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Seasonal Period
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Season Name</Label>
                    <Input
                      placeholder="e.g., Holiday Peak"
                      value={newSeason.name || ''}
                      onChange={(e) => setNewSeason({ ...newSeason, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Price Adjustment</Label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[(newSeason.price_multiplier || 1) * 100]}
                        onValueChange={([value]) => setNewSeason({
                          ...newSeason,
                          price_multiplier: value / 100,
                        })}
                        min={50}
                        max={200}
                        step={5}
                        className="flex-1"
                      />
                      <Badge variant="outline" className="w-16 justify-center">
                        {((newSeason.price_multiplier || 1) - 1) > 0 ? '+' : ''}
                        {Math.round(((newSeason.price_multiplier || 1) - 1) * 100)}%
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          {startDate ? format(startDate, 'PPP') : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={startDate}
                          onSelect={setStartDate}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          {endDate ? format(endDate, 'PPP') : 'Select date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={endDate}
                          onSelect={setEndDate}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={newSeason.is_recurring || false}
                      onCheckedChange={(checked) => setNewSeason({
                        ...newSeason,
                        is_recurring: checked,
                      })}
                    />
                    <Label>Repeat yearly</Label>
                  </div>
                  <Button onClick={addSeasonalAdjustment} disabled={isSaving}>
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Add Season
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PricingRulesManager;
