import { useCallback, useMemo } from 'react';
import { useCountry, countries, CountryCode } from '@/contexts/CountryContext';

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  locale: string;
}

// Currency mapping with exchange rates (FCFA as base)
export const currencyConfig: Record<string, CurrencyInfo & { rate: number }> = {
  FCFA: { code: 'XOF', symbol: 'FCFA', name: 'Franc CFA', locale: 'fr-FR', rate: 1 },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghana Cedi', locale: 'en-GH', rate: 0.025 },
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', locale: 'en-NG', rate: 2.65 },
};

// Country to currency mapping
const countryCurrencyMap: Record<CountryCode, string> = {
  togo: 'FCFA',
  benin: 'FCFA',
  burkinafaso: 'FCFA',
  ivorycoast: 'FCFA',
  senegal: 'FCFA',
  ghana: 'GHS',
};

export const useCurrency = () => {
  const { country } = useCountry();

  const currentCurrency = useMemo(() => {
    const currencyCode = countryCurrencyMap[country] || 'FCFA';
    return currencyConfig[currencyCode];
  }, [country]);

  const formatPrice = useCallback((amount: number, options?: {
    showSymbol?: boolean;
    showCode?: boolean;
    decimals?: number;
  }) => {
    const { showSymbol = true, showCode = true, decimals = 0 } = options || {};
    
    const formatted = new Intl.NumberFormat(currentCurrency.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);

    if (showSymbol && showCode) {
      return `${formatted} ${currentCurrency.symbol}`;
    }
    if (showSymbol) {
      return `${currentCurrency.symbol}${formatted}`;
    }
    return formatted;
  }, [currentCurrency]);

  const convertFromFCFA = useCallback((amountInFCFA: number): number => {
    return Math.round(amountInFCFA * currentCurrency.rate);
  }, [currentCurrency]);

  const convertToFCFA = useCallback((amount: number): number => {
    return Math.round(amount / currentCurrency.rate);
  }, [currentCurrency]);

  const formatPriceWithConversion = useCallback((amountInFCFA: number, options?: {
    showSymbol?: boolean;
    showCode?: boolean;
    decimals?: number;
    showPerNight?: boolean;
  }) => {
    const { showPerNight = false, ...formatOptions } = options || {};
    const convertedAmount = convertFromFCFA(amountInFCFA);
    const formatted = formatPrice(convertedAmount, formatOptions);
    
    if (showPerNight) {
      const nightText = currentCurrency.locale.startsWith('fr') ? '/nuit' : '/night';
      return `${formatted}${nightText}`;
    }
    return formatted;
  }, [convertFromFCFA, formatPrice, currentCurrency]);

  const getCurrencySymbol = useCallback(() => {
    return currentCurrency.symbol;
  }, [currentCurrency]);

  const getCurrencyCode = useCallback(() => {
    return currentCurrency.code;
  }, [currentCurrency]);

  return {
    currentCurrency,
    formatPrice,
    formatPriceWithConversion,
    convertFromFCFA,
    convertToFCFA,
    getCurrencySymbol,
    getCurrencyCode,
  };
};

// Utility function for non-hook usage
export const formatCurrencyStatic = (
  amount: number,
  currencyCode: string = 'FCFA'
): string => {
  const config = currencyConfig[currencyCode] || currencyConfig.FCFA;
  const formatted = new Intl.NumberFormat(config.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${config.symbol}`;
};
