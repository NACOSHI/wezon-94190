import React from 'react';
import { useCurrency } from '@/hooks/useCurrency';

interface CurrencyDisplayProps {
  amount: number;
  showPerNight?: boolean;
  showSymbol?: boolean;
  showCode?: boolean;
  className?: string;
  priceClassName?: string;
  unitClassName?: string;
}

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  amount,
  showPerNight = false,
  showSymbol = true,
  showCode = true,
  className = '',
  priceClassName = 'font-bold text-foreground',
  unitClassName = 'text-muted-foreground',
}) => {
  const { formatPriceWithConversion, currentCurrency } = useCurrency();

  const formattedPrice = formatPriceWithConversion(amount, {
    showSymbol: false,
    showCode: false,
  });

  const nightText = currentCurrency.locale.startsWith('fr') ? '/nuit' : '/night';

  return (
    <span className={className}>
      <span className={priceClassName}>
        {formattedPrice}
      </span>
      {(showSymbol || showCode) && (
        <span className={`ml-1 ${unitClassName}`}>
          {currentCurrency.symbol}
          {showPerNight && nightText}
        </span>
      )}
    </span>
  );
};

export default CurrencyDisplay;
