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
    { name: 'Ouagadougou', country: 'Burkina Faso', flag: '🇧🇫' },
    { name: 'Accra', country: 'Ghana', flag: '🇬🇭' },
    { name: 'Abidjan', country: 'Côte d\'Ivoire', flag: '🇨🇮' },
    { name: 'Dakar', country: 'Sénégal', flag: '🇸🇳' }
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
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide py-1">
      {/* City selector - compact */}
      <div className="flex gap-1 shrink-0">
        {cities.slice(0, 3).map((city) => (
          <Button
            key={city.name}
            variant={selectedCity === city.name ? "default" : "ghost"}
            size="sm"
            onClick={() => setSelectedCity(city.name)}
            className="h-7 text-xs px-2 shrink-0"
          >
            {city.flag}
          </Button>
        ))}
      </div>

      {weatherData && (
        <div className="flex items-center gap-3 shrink-0">
          {/* Current Weather - compact */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 rounded-full">
            {getWeatherIcon(weatherData.condition)}
            <span className="text-sm font-semibold">{weatherData.temperature}°C</span>
            <span className="text-xs text-muted-foreground hidden sm:inline">{weatherData.condition}</span>
          </div>

          {/* Currency - compact */}
          {currencyData && (
            <div className="flex items-center gap-1 px-3 py-1.5 bg-accent/10 rounded-full text-xs">
              <DollarSign className="h-3 w-3 text-accent" />
              <span className="font-medium">1€ = 656 FCFA</span>
              {getTrendIcon(currencyData.trend)}
            </div>
          )}
        </div>
      )}

      <Button
        variant="ghost"
        size="sm"
        onClick={fetchWeatherAndCurrency}
        disabled={isLoading}
        className="h-7 w-7 p-0 shrink-0"
      >
        <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
      </Button>
    </div>
  );
};

export default SmartWeatherCurrency;