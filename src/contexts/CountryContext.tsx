import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type CountryCode = 'togo' | 'benin' | 'burkinafaso' | 'ghana' | 'ivorycoast' | 'senegal';

interface CountryContextType {
  country: CountryCode;
  setCountry: (country: CountryCode) => void;
  isDetecting: boolean;
}

const CountryContext = createContext<CountryContextType | undefined>(undefined);

export const countries = [
  { code: 'togo' as CountryCode, name: 'Togo', flag: '🇹🇬', currency: 'FCFA' },
  { code: 'benin' as CountryCode, name: 'Bénin', flag: '🇧🇯', currency: 'FCFA' },
  { code: 'burkinafaso' as CountryCode, name: 'Burkina Faso', flag: '🇧🇫', currency: 'FCFA' },
  { code: 'ghana' as CountryCode, name: 'Ghana', flag: '🇬🇭', currency: 'GHS' },
  { code: 'ivorycoast' as CountryCode, name: 'Côte d\'Ivoire', flag: '🇨🇮', currency: 'FCFA' },
  { code: 'senegal' as CountryCode, name: 'Sénégal', flag: '🇸🇳', currency: 'FCFA' }
];

export const CountryProvider = ({ children }: { children: ReactNode }) => {
  const [country, setCountryState] = useState<CountryCode>('togo');
  const [isDetecting, setIsDetecting] = useState(true);

  useEffect(() => {
    // Check if user has a saved preference
    const savedCountry = localStorage.getItem('wezon_country') as CountryCode;
    if (savedCountry && countries.find(c => c.code === savedCountry)) {
      setCountryState(savedCountry);
      setIsDetecting(false);
      return;
    }

    // Detect country via IP geolocation
    const detectCountry = async () => {
      try {
        // Using ipapi.co for IP geolocation (free, no API key required)
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        // Map country codes to our supported countries
        const countryMap: Record<string, CountryCode> = {
          'TG': 'togo',
          'BJ': 'benin',
          'BF': 'burkinafaso',
          'GH': 'ghana',
          'CI': 'ivorycoast',
          'SN': 'senegal'
        };

        const detectedCountry = countryMap[data.country_code];
        if (detectedCountry) {
          setCountryState(detectedCountry);
          localStorage.setItem('wezon_country', detectedCountry);
        }
      } catch (error) {
        console.error('Country detection failed:', error);
        // Default to Togo if detection fails
      } finally {
        setIsDetecting(false);
      }
    };

    detectCountry();
  }, []);

  const setCountry = (newCountry: CountryCode) => {
    setCountryState(newCountry);
    localStorage.setItem('wezon_country', newCountry);
  };

  return (
    <CountryContext.Provider value={{ country, setCountry, isDetecting }}>
      {children}
    </CountryContext.Provider>
  );
};

export const useCountry = () => {
  const context = useContext(CountryContext);
  if (context === undefined) {
    throw new Error('useCountry must be used within a CountryProvider');
  }
  return context;
};
