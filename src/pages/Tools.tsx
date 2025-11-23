import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowRightLeft, Calculator, Ruler, TrendingUp, WifiOff, Wifi, RefreshCw, Clock } from 'lucide-react';
import { CompactLayout } from '@/components/CompactLayout';
import { useOfflineToolsData } from '@/hooks/useOfflineToolsData';
import { useToast } from '@/hooks/use-toast';
import { CalendlyIntegration } from '@/components/CalendlyIntegration';
import { CSRFTestPanel } from '@/components/CSRFTestPanel';

const Tools = () => {
  const { toast } = useToast();
  const { 
    data: cachedData, 
    isOnline, 
    isStale, 
    isUpdating, 
    dataAge, 
    lastUpdated,
    manualRefresh 
  } = useOfflineToolsData();

  // Currency Converter State
  const [currencyAmount, setCurrencyAmount] = useState<string>('1000');
  const [fromCurrency, setFromCurrency] = useState('FCFA');
  const [toCurrency, setToCurrency] = useState('USD');
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);

  // Tip Calculator State
  const [billAmount, setBillAmount] = useState<string>('');
  const [tipPercentage, setTipPercentage] = useState<number>(10);
  const [customTip, setCustomTip] = useState<string>('');

  // Unit Converter State
  const [unitValue, setUnitValue] = useState<string>('');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [unitResult, setUnitResult] = useState<number | null>(null);

  // Use cached data
  const exchangeRates = cachedData.exchangeRates;
  const tipGuide = cachedData.tipGuide;
  const unitConversions = cachedData.unitConversions;

  const handleCurrencyConvert = () => {
    const amount = parseFloat(currencyAmount);
    if (isNaN(amount)) return;

    // Convert to FCFA first, then to target currency
    const amountInFCFA = amount / exchangeRates[fromCurrency as keyof typeof exchangeRates];
    const result = amountInFCFA * exchangeRates[toCurrency as keyof typeof exchangeRates];
    setConvertedAmount(result);
  };

  const calculateTip = () => {
    const amount = parseFloat(billAmount);
    if (isNaN(amount)) return { tip: 0, total: 0 };
    
    const percentage = customTip ? parseFloat(customTip) : tipPercentage;
    const tip = amount * (percentage / 100);
    const total = amount + tip;
    
    return { tip, total };
  };

  const handleUnitConvert = () => {
    const value = parseFloat(unitValue);
    if (isNaN(value)) return;

    if (fromUnit === 'celsius' && toUnit === 'fahrenheit') {
      setUnitResult((value * 9/5) + 32);
    } else if (fromUnit === 'fahrenheit' && toUnit === 'celsius') {
      setUnitResult((value - 32) * 5/9);
    } else {
      const fromConversions = unitConversions[fromUnit as keyof typeof unitConversions];
      if (fromConversions && typeof fromConversions === 'object') {
        const conversion = (fromConversions as any)[toUnit];
        if (typeof conversion === 'number') {
          setUnitResult(value * conversion);
        }
      }
    }
  };

  const tipCalc = calculateTip();

  const handleRefresh = () => {
    if (isOnline) {
      manualRefresh();
      toast({
        title: "Mise à jour...",
        description: "Récupération des derniers taux de change"
      });
    } else {
      toast({
        title: "Mode hors ligne",
        description: "Impossible de mettre à jour sans connexion",
        variant: "destructive"
      });
    }
  };

  return (
    <CompactLayout>
      <div className="max-w-5xl mx-auto space-y-4 p-4">
        {/* Online/Offline Status Badge */}
        <div className="flex items-center justify-between">
          <div className="text-center flex-1">
            <h1 className="text-2xl font-bold">Outils de voyage</h1>
            <p className="text-sm text-muted-foreground">Convertisseurs et calculatrices pour faciliter votre séjour</p>
          </div>
          
          <div className="flex flex-col items-end gap-1.5">
            <Badge 
              variant={isOnline ? "default" : "destructive"} 
              className="flex items-center gap-1.5 px-2 py-1"
            >
              {isOnline ? (
                <>
                  <Wifi className="h-3 w-3" />
                  <span className="text-xs">En ligne</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span className="text-xs">Hors ligne</span>
                </>
              )}
            </Badge>
            
            <div className="flex items-center gap-1.5">
              <Badge variant="outline" className="flex items-center gap-1 px-2 py-0.5">
                <Clock className="h-2.5 w-2.5" />
                <span className="text-[10px]">{dataAge}</span>
              </Badge>
              
              {isStale && (
                <Badge variant="secondary" className="px-2 py-0.5">
                  <span className="text-[10px]">Données anciennes</span>
                </Badge>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRefresh}
                disabled={!isOnline || isUpdating}
                className="h-6 w-6 p-0"
              >
                <RefreshCw className={`h-3 w-3 ${isUpdating ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </div>

        {/* Offline Warning */}
        {!isOnline && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
            <WifiOff className="h-4 w-4 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-yellow-800">Mode hors ligne</p>
              <p className="text-xs text-yellow-700">
                Données mises en cache le {lastUpdated.toLocaleDateString('fr-FR')} à {lastUpdated.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        )}

        {/* Stale Data Warning */}
        {isOnline && isStale && !isUpdating && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2">
            <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-medium text-blue-800">Taux de change anciens</p>
              <p className="text-xs text-blue-700">
                Les données ont plus de 24h. Cliquez sur <RefreshCw className="h-3 w-3 inline" /> pour actualiser.
              </p>
            </div>
          </div>
        )}

        <Tabs defaultValue="currency" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="currency" className="text-xs">
              <ArrowRightLeft className="h-3.5 w-3.5 mr-1" />
              Devises
            </TabsTrigger>
            <TabsTrigger value="tip" className="text-xs">
              <Calculator className="h-3.5 w-3.5 mr-1" />
              Pourboire
            </TabsTrigger>
            <TabsTrigger value="units" className="text-xs">
              <Ruler className="h-3.5 w-3.5 mr-1" />
              Unités
            </TabsTrigger>
            <TabsTrigger value="booking" className="text-xs">
              <Clock className="h-3.5 w-3.5 mr-1" />
              RDV
            </TabsTrigger>
            <TabsTrigger value="security" className="text-xs">
              🔒 Test
            </TabsTrigger>
          </TabsList>

          <TabsContent value="currency" className="space-y-3 mt-3">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4" />
                  Convertisseur de devises
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Montant</Label>
                  <Input
                    type="number"
                    placeholder="1000"
                    value={currencyAmount}
                    onChange={(e) => setCurrencyAmount(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label className="text-xs">De</Label>
                    <select
                      value={fromCurrency}
                      onChange={(e) => setFromCurrency(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      <option value="FCFA">FCFA (XOF)</option>
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GHS">GHS (₵)</option>
                      <option value="NGN">NGN (₦)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Vers</Label>
                    <select
                      value={toCurrency}
                      onChange={(e) => setToCurrency(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="FCFA">FCFA (XOF)</option>
                      <option value="GHS">GHS (₵)</option>
                      <option value="NGN">NGN (₦)</option>
                    </select>
                  </div>
                </div>

                <Button onClick={handleCurrencyConvert} className="w-full h-9 text-sm">
                  Convertir
                </Button>

                {convertedAmount !== null && (
                  <div className="p-3 bg-gradient-to-br from-orange-50 to-red-50 rounded-lg border border-orange-200">
                    <p className="text-xs text-gray-600 mb-1">Résultat</p>
                    <p className="text-xl font-bold text-orange-600">
                      {convertedAmount.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })} {toCurrency}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Taux: 1 {fromCurrency} = {(exchangeRates[toCurrency as keyof typeof exchangeRates] / exchangeRates[fromCurrency as keyof typeof exchangeRates]).toFixed(6)} {toCurrency}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>Mis à jour: {dataAge}</span>
                  </div>
                  {!isOnline && (
                    <Badge variant="outline" className="text-[10px] py-0">
                      <WifiOff className="h-2.5 w-2.5 mr-1" />
                      Cache
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tip" className="space-y-3 mt-3">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Calculateur de pourboire
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Montant de l'addition</Label>
                  <Input
                    type="number"
                    placeholder="15000"
                    value={billAmount}
                    onChange={(e) => setBillAmount(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Pourcentage de pourboire</Label>
                  <div className="flex gap-2">
                    {[10, 15, 20].map((percent) => (
                      <Button
                        key={percent}
                        variant={tipPercentage === percent && !customTip ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setTipPercentage(percent);
                          setCustomTip('');
                        }}
                        className="flex-1 h-8 text-xs"
                      >
                        {percent}%
                      </Button>
                    ))}
                    <Input
                      type="number"
                      placeholder="Custom"
                      value={customTip}
                      onChange={(e) => setCustomTip(e.target.value)}
                      className="w-20 h-8 text-xs"
                    />
                  </div>
                </div>

                {billAmount && (
                  <div className="space-y-2 p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-600">Pourboire</span>
                      <span className="font-semibold text-green-600">
                        {tipCalc.tip.toLocaleString()} FCFA
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-green-200">
                      <span className="text-sm font-medium">Total</span>
                      <span className="text-lg font-bold text-green-600">
                        {tipCalc.total.toLocaleString()} FCFA
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-medium">Guide par pays</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(tipGuide).map(([country, tips]) => (
                      <div key={country} className="p-2 bg-muted rounded text-xs">
                        <p className="font-medium capitalize mb-1">{country.replace('ivorycoast', 'Côte d\'Ivoire')}</p>
                        <p className="text-[10px] text-muted-foreground">Standard: {tips.standard}% | Bon: {tips.good}% | Excellent: {tips.excellent}%</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="units" className="space-y-3 mt-3">
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Ruler className="h-4 w-4" />
                  Convertisseur d'unités
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Valeur</Label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={unitValue}
                    onChange={(e) => setUnitValue(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label className="text-xs">De</Label>
                    <select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      <optgroup label="Distance">
                        <option value="km">Kilomètres (km)</option>
                        <option value="mi">Miles (mi)</option>
                        <option value="m">Mètres (m)</option>
                        <option value="ft">Pieds (ft)</option>
                      </optgroup>
                      <optgroup label="Température">
                        <option value="celsius">Celsius (°C)</option>
                        <option value="fahrenheit">Fahrenheit (°F)</option>
                      </optgroup>
                      <optgroup label="Poids">
                        <option value="kg">Kilogrammes (kg)</option>
                        <option value="lb">Livres (lb)</option>
                        <option value="g">Grammes (g)</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Vers</Label>
                    <select
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm"
                    >
                      <optgroup label="Distance">
                        <option value="mi">Miles (mi)</option>
                        <option value="km">Kilomètres (km)</option>
                        <option value="m">Mètres (m)</option>
                        <option value="ft">Pieds (ft)</option>
                      </optgroup>
                      <optgroup label="Température">
                        <option value="fahrenheit">Fahrenheit (°F)</option>
                        <option value="celsius">Celsius (°C)</option>
                      </optgroup>
                      <optgroup label="Poids">
                        <option value="lb">Livres (lb)</option>
                        <option value="kg">Kilogrammes (kg)</option>
                        <option value="g">Grammes (g)</option>
                      </optgroup>
                    </select>
                  </div>
                </div>

                <Button onClick={handleUnitConvert} className="w-full h-9 text-sm">
                  Convertir
                </Button>

                {unitResult !== null && (
                  <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-gray-600 mb-1">Résultat</p>
                    <p className="text-xl font-bold text-blue-600">
                      {unitResult.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })} {toUnit}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Badge variant="outline" className="justify-center py-1">1 km = 0.62 mi</Badge>
                  <Badge variant="outline" className="justify-center py-1">1 kg = 2.20 lb</Badge>
                  <Badge variant="outline" className="justify-center py-1">0°C = 32°F</Badge>
                  <Badge variant="outline" className="justify-center py-1">1 m = 3.28 ft</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="booking" className="space-y-3 mt-3">
            <CalendlyIntegration 
              title="Prendre rendez-vous"
              description="Planifiez une consultation avec notre équipe pour discuter de vos besoins, visites de propriétés ou toute question sur nos services."
            />
          </TabsContent>

          <TabsContent value="security" className="space-y-3 mt-3">
            <CSRFTestPanel />
          </TabsContent>
        </Tabs>
      </div>
    </CompactLayout>
  );
};

export default Tools;
