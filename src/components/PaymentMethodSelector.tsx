import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import MobilePayment from './MobilePayment';
import EnhancedMobilePayment from './EnhancedMobilePayment';
import CryptoPayment from './CryptoPayment';
import { ArrowLeft } from 'lucide-react';
import { useCountry } from '@/contexts/CountryContext';

interface PaymentMethodSelectorProps {
  amount: number;
  country?: string;
  bookingId?: string;
  onPaymentComplete?: (paymentData: any) => void;
}

const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({ 
  amount, 
  country: propCountry, 
  bookingId,
  onPaymentComplete 
}) => {
  const { country: contextCountry } = useCountry();
  const country = propCountry || contextCountry;
  const [selectedPaymentType, setSelectedPaymentType] = useState<'standard' | 'enhanced' | 'crypto' | null>(null);

  const handleCryptoPaymentComplete = (transactionHash: string) => {
    onPaymentComplete?.({
      method: 'crypto',
      transactionHash,
      amount,
      status: 'confirmed'
    });
  };

  const handleBackToSelection = () => {
    setSelectedPaymentType(null);
  };

  if (selectedPaymentType === 'crypto') {
    return (
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          onClick={handleBackToSelection}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux modes de paiement
        </Button>
        <CryptoPayment 
          amount={amount}
          onPaymentComplete={handleCryptoPaymentComplete}
          onCancel={handleBackToSelection}
        />
      </div>
    );
  }

  if (selectedPaymentType === 'enhanced') {
    return (
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          onClick={handleBackToSelection}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux modes de paiement
        </Button>
        <EnhancedMobilePayment 
          amount={amount} 
          country={country} 
          bookingId={bookingId}
        />
      </div>
    );
  }

  if (selectedPaymentType === 'standard') {
    return (
      <div className="space-y-4">
        <Button 
          variant="ghost" 
          onClick={handleBackToSelection}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux modes de paiement
        </Button>
        <MobilePayment 
          amount={amount} 
          country={country}
        />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choisir le mode de paiement</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <Button
            variant="outline"
            className="h-auto p-6 text-left"
            onClick={() => setSelectedPaymentType('crypto')}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <span className="text-2xl">₿</span>
                <div>
                  <h3 className="font-semibold">Cryptomonnaie</h3>
                  <p className="text-sm text-gray-600">Bitcoin, Ethereum, USDT</p>
                  <p className="text-xs text-green-600">Frais réduits • Paiement rapide</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-amber-600">0.5% de frais</div>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-6 text-left"
            onClick={() => setSelectedPaymentType('enhanced')}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <span className="text-2xl">📱</span>
                <div>
                  <h3 className="font-semibold">Paiement mobile avancé</h3>
                  <p className="text-sm text-gray-600">Mobile Money + Paiement échelonné</p>
                  <p className="text-xs text-blue-600">Options flexibles • Agents locaux</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-blue-600">1.2-2.9% de frais</div>
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-6 text-left"
            onClick={() => setSelectedPaymentType('standard')}
          >
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <span className="text-2xl">💳</span>
                <div>
                  <h3 className="font-semibold">Paiement standard</h3>
                  <p className="text-sm text-gray-600">Mobile Money + Carte bancaire</p>
                  <p className="text-xs text-gray-600">Simple et rapide</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-600">Frais variables</div>
              </div>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentMethodSelector;