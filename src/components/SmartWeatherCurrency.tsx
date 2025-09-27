import React, { useState, useEffect } from 'react';
import { Cloud, Sun, CloudRain, Wind, DollarSign, TrendingUp, RefreshCw, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  forecast: {
    day: string;
    high: number;
    low: number;
    condition: string;
  }[];
  alerts?: string[];
}

interface CurrencyData {
  baseCurrency: string;
  rates: {
    USD: number;
    EUR: number;
    XOF: number; // CFA Franc
  };
  lastUpdated: Date;
  trend: 'up' | 'down' | 'stable';
}

const SmartWeatherCurrency = () => {
  const [selectedCity, setSelectedCity] = useState('Lomé');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [currencyData, setCurrencyData] = useState<CurrencyData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const cities = [
    { name: 'Lomé', country: 'Togo', flag: '🇹🇬' },
    { name: 'Cotonou', country: 'Bénin', flag: '🇧🇯' },
    { name: 'Ouagadougou', country: 'Burkina Faso', flag: '🇧🇫' }
  ];

  useEffect(() => {
    fetchWeatherAndCurrency();
  }, [selectedCity]);

  const fetchWeatherAndCurrency = async () => {
    setIsLoading(true);
    try {
      // Mock weather data (in real app, would fetch from weather API)
      const mockWeather: WeatherData = {
        city: selectedCity,
        country: cities.find(c => c.name === selectedCity)?.country || '',
        temperature: Math.floor(Math.random() * 10) + 28, // 28-38°C
        condition: ['Ensoleillé', 'Nuageux', 'Pluvieux'][Math.floor(Math.random() * 3)],
        humidity: Math.floor(Math.random() * 30) + 60, // 60-90%
        windSpeed: Math.floor(Math.random() * 15) + 5, // 5-20 km/h
        forecast: [
          { day: 'Aujourd\'hui', high: 32, low: 24, condition: 'Ensoleillé' },
          { day: 'Demain', high: 31, low: 23, condition: 'Nuageux' },
          { day: 'Après-demain', high: 29, low: 22, condition: 'Pluvieux' }
        ],
        alerts: selectedCity === 'Cotonou' ? ['Risque de pluie intense cet après-midi'] : undefined
      };

      // Mock currency data
      const mockCurrency: CurrencyData = {
        baseCurrency: 'XOF',
        rates: {
          USD: 0.00165, // 1 CFA = 0.00165 USD
          EUR: 0.00152, // 1 CFA = 0.00152 EUR
          XOF: 1
        },
        lastUpdated: new Date(),
        trend: ['up', 'down', 'stable'][Math.floor(Math.random() * 3)] as any
      };

      setWeatherData(mockWeather);
      setCurrencyData(mockCurrency);
    } catch (error) {
      toast({
        title: "Erreur de chargement",
        description: "Impossible de récupérer les données météo et devise",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'ensoleillé':
        return <Sun className="h-8 w-8 text-yellow-500" />;
      case 'nuageux':
        return <Cloud className="h-8 w-8 text-gray-500" />;
      case 'pluvieux':
        return <CloudRain className="h-8 w-8 text-blue-500" />;
      default:
        return <Sun className="h-8 w-8 text-yellow-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />;
      default:
        return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  const convertCurrency = (amount: number, from: string, to: string) => {
    if (!currencyData) return 0;
    
    if (from === 'XOF' && to === 'USD') {
      return amount * currencyData.rates.USD;
    } else if (from === 'XOF' && to === 'EUR') {
      return amount * currencyData.rates.EUR;
    } else if (from === 'USD' && to === 'XOF') {
      return amount / currencyData.rates.USD;
    } else if (from === 'EUR' && to === 'XOF') {
      return amount / currencyData.rates.EUR;
    }
    return amount;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Météo et Devises en Temps Réel</h2>
        <p className="text-muted-foreground">
          Informations essentielles pour votre voyage d'affaires
        </p>
      </div>

      {/* City Selector */}
      <div className="flex justify-center gap-2 flex-wrap">
        {cities.map((city) => (
          <Button
            key={city.name}
            variant={selectedCity === city.name ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCity(city.name)}
            className="flex items-center gap-2"
          >
            <span>{city.flag}</span>
            {city.name}
          </Button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Weather Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              {weatherData && getWeatherIcon(weatherData.condition)}
              Météo à {selectedCity}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchWeatherAndCurrency}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {weatherData && (
              <>
                {/* Current Weather */}
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">
                    {weatherData.temperature}°C
                  </div>
                  <p className="text-lg text-muted-foreground">{weatherData.condition}</p>
                  <div className="flex justify-center gap-4 mt-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Wind className="h-4 w-4" />
                      {weatherData.windSpeed} km/h
                    </div>
                    <div>Humidité: {weatherData.humidity}%</div>
                  </div>
                </div>

                {/* Weather Alerts */}
                {weatherData.alerts && weatherData.alerts.length > 0 && (
                  <Card className="bg-orange-50 border-orange-200">
                    <CardContent className="p-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium text-orange-800">Alerte Météo</h4>
                          {weatherData.alerts.map((alert, index) => (
                            <p key={index} className="text-sm text-orange-700">{alert}</p>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 3-Day Forecast */}
                <div className="space-y-3">
                  <h4 className="font-medium">Prévisions 3 jours</h4>
                  {weatherData.forecast.map((day, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">{day.day}</span>
                      <span className="text-sm text-muted-foreground">{day.condition}</span>
                      <span className="text-sm">
                        {day.high}° / {day.low}°
                      </span>
                    </div>
                  ))}
                </div>

                {/* Travel Recommendations */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-3">
                    <h4 className="font-medium text-blue-800 mb-2">Conseils Voyage</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      {weatherData.temperature > 35 && (
                        <p>• Température élevée - Hydratez-vous régulièrement</p>
                      )}
                      {weatherData.condition.includes('Pluvieux') && (
                        <p>• Prévoyez un parapluie ou imperméable</p>
                      )}
                      {weatherData.humidity > 80 && (
                        <p>• Humidité forte - Vêtements légers recommandés</p>
                      )}
                      <p>• Meilleurs horaires pour les déplacements: 6h-8h et 18h-20h</p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </CardContent>
        </Card>

        {/* Currency Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Convertisseur de Devises
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currencyData && (
              <>
                {/* Exchange Rates */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">1 USD =</span>
                      {getTrendIcon(currencyData.trend)}
                    </div>
                    <span className="font-bold">
                      {(1 / currencyData.rates.USD).toLocaleString()} FCFA
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">1 EUR =</span>
                      {getTrendIcon(currencyData.trend)}
                    </div>
                    <span className="font-bold">
                      {(1 / currencyData.rates.EUR).toLocaleString()} FCFA
                    </span>
                  </div>
                </div>

                {/* Quick Conversions */}
                <div className="space-y-3">
                  <h4 className="font-medium">Conversions Rapides</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {[50000, 100000, 250000, 500000].map((amount) => (
                      <div key={amount} className="p-2 border rounded">
                        <div className="font-medium">{amount.toLocaleString()} FCFA</div>
                        <div className="text-muted-foreground">
                          ≈ {convertCurrency(amount, 'XOF', 'USD').toFixed(0)} USD
                        </div>
                        <div className="text-muted-foreground">
                          ≈ {convertCurrency(amount, 'XOF', 'EUR').toFixed(0)} EUR
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Currency Tips */}
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-3">
                    <h4 className="font-medium text-green-800 mb-2">Conseils Financiers</h4>
                    <div className="text-sm text-green-700 space-y-1">
                      <p>• Mobile Money largement accepté (T-Money, Flooz, Orange Money)</p>
                      <p>• Négociation possible dans les marchés (prix souvent en FCFA)</p>
                      <p>• Cartes de crédit acceptées dans les hôtels et grands restaurants</p>
                      <p>• Toujours avoir du liquide pour les petits commerçants</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="text-xs text-muted-foreground text-center">
                  Dernière mise à jour: {currencyData.lastUpdated.toLocaleTimeString()}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SmartWeatherCurrency;