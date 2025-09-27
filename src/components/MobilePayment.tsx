
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Smartphone, CreditCard, Banknote, Shield } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useSecureInput } from "@/hooks/useSecureInput";
import { useCSRF } from "@/hooks/useCSRF";
import { supabase } from "@/integrations/supabase/client";

const MobilePayment = ({ amount, country = 'togo' }: { amount: number; country?: string }) => {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const { toast } = useToast();
  const { validatePhoneNumber, validateAmount, isValidating } = useSecureInput();
  const { getValidToken, isLoading: csrfLoading } = useCSRF();

  const paymentMethodsByCountry = {
    togo: [
      { id: 'tmoney', name: 'T-Money', icon: '📱', color: 'bg-blue-500' },
      { id: 'mixx', name: 'Mixx by YAS', icon: '💳', color: 'bg-green-500' },
      { id: 'flooz', name: 'FLOOZ', icon: '📲', color: 'bg-orange-500' },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500' },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500' },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500' }
    ],
    benin: [
      { id: 'mtn', name: 'MTN Mobile Money', icon: '📱', color: 'bg-yellow-500' },
      { id: 'moov', name: 'Moov Money', icon: '💳', color: 'bg-blue-500' },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500' },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500' },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500' }
    ],
    burkinafaso: [
      { id: 'orange', name: 'Orange Money', icon: '📱', color: 'bg-orange-500' },
      { id: 'moov', name: 'Moov Money', icon: '💳', color: 'bg-blue-500' },
      { id: 'coris', name: 'Coris Money', icon: '📲', color: 'bg-green-500' },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500' },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500' },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500' }
    ],
    ghana: [
      { id: 'mtn', name: 'MTN Mobile Money', icon: '📱', color: 'bg-yellow-500' },
      { id: 'vodafone', name: 'Vodafone Cash', icon: '💳', color: 'bg-red-500' },
      { id: 'airteltigo', name: 'AirtelTigo Money', icon: '📲', color: 'bg-green-500' },
      { id: 'zeepay', name: 'Zeepay', icon: '⚡', color: 'bg-indigo-500' },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500' },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500' },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500' }
    ],
    ivorycoast: [
      { id: 'orange', name: 'Orange Money', icon: '📱', color: 'bg-orange-500' },
      { id: 'mtn', name: 'MTN Mobile Money', icon: '💳', color: 'bg-yellow-500' },
      { id: 'moov', name: 'Moov Money', icon: '📲', color: 'bg-blue-500' },
      { id: 'wave', name: 'Wave', icon: '🌊', color: 'bg-cyan-500' },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500' },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500' },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500' }
    ]
  };

  const paymentMethods = paymentMethodsByCountry[country] || paymentMethodsByCountry.togo;

  // Validate phone number in real-time
  const handlePhoneChange = async (value: string) => {
    setPhoneNumber(value);
    setPhoneError('');
    
    if (value && value.length >= 8) {
      const validation = await validatePhoneNumber(value);
      if (!validation.valid) {
        setPhoneError(validation.error || 'Numéro de téléphone invalide');
      } else {
        setPhoneNumber(validation.normalized || value);
      }
    }
  };

  const handlePayment = async () => {
    if (!selectedMethod) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un mode de paiement",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Validate amount first
      const amountValidation = await validateAmount(amount.toString());
      if (!amountValidation.valid) {
        toast({
          title: "Erreur",
          description: amountValidation.error || "Montant invalide",
          variant: "destructive"
        });
        return;
      }

      // Validate phone number for mobile money methods
      const mobileMethods = ['tmoney', 'mixx', 'flooz', 'mtn', 'moov', 'orange', 'coris', 'vodafone', 'airteltigo', 'zeepay', 'wave'];
      if (mobileMethods.includes(selectedMethod)) {
        if (!phoneNumber) {
          toast({
            title: "Erreur",
            description: "Veuillez entrer votre numéro de téléphone",
            variant: "destructive"
          });
          return;
        }

        const phoneValidation = await validatePhoneNumber(phoneNumber);
        if (!phoneValidation.valid) {
          setPhoneError(phoneValidation.error || 'Numéro de téléphone invalide');
          toast({
            title: "Erreur",
            description: "Numéro de téléphone invalide",
            variant: "destructive"
          });
          return;
        }
      }

      // Get CSRF token
      const csrfToken = await getValidToken();
      if (!csrfToken) {
        toast({
          title: "Erreur de sécurité",
          description: "Impossible de sécuriser la transaction",
          variant: "destructive"
        });
        return;
      }

      // Verify payment with server
      const { data: verification, error } = await supabase.functions.invoke('verify-payment', {
        body: {
          amount,
          method: selectedMethod,
          phoneNumber: phoneNumber || undefined,
          csrfToken
        }
      });

      if (error || !verification.valid) {
        toast({
          title: "Erreur de validation",
          description: verification?.error || "Validation du paiement échouée",
          variant: "destructive"
        });
        return;
      }

      toast({
        title: "Paiement sécurisé",
        description: `Paiement de ${verification.totalAmount.toLocaleString()} FCFA (incluant frais: ${verification.transactionFee} FCFA) via ${paymentMethods.find(m => m.id === selectedMethod)?.name}`,
      });

    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Erreur",
        description: "Erreur lors du traitement du paiement",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Modes de paiement
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {paymentMethods.map((method) => (
            <Button
              key={method.id}
              variant={selectedMethod === method.id ? "default" : "outline"}
              className={`justify-start h-auto p-4 ${selectedMethod === method.id ? method.color : ''}`}
              onClick={() => setSelectedMethod(method.id)}
            >
              <span className="text-lg mr-3">{method.icon}</span>
              <div className="text-left">
                <div className="font-medium">{method.name}</div>
                {method.id === 'cash' && (
                  <div className="text-xs opacity-80">Paiement à l'arrivée</div>
                )}
              </div>
            </Button>
          ))}
        </div>

        {selectedMethod && selectedMethod !== 'cash' && selectedMethod !== 'stripe' && selectedMethod !== 'crypto' && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Numéro de téléphone</label>
            <Input
              placeholder="Ex: +228 XX XX XX XX"
              value={phoneNumber}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={phoneError ? "border-red-500" : ""}
            />
            {phoneError && (
              <p className="text-sm text-red-500">{phoneError}</p>
            )}
            {isValidating && (
              <p className="text-sm text-gray-500">Validation en cours...</p>
            )}
          </div>
        )}

        {selectedMethod === 'crypto' && (
          <div className="space-y-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-lg">₿</span>
              <span className="font-medium">Paiement Crypto</span>
            </div>
            <p className="text-sm text-gray-600">
              Bitcoin, Ethereum, USDT supportés. Paiement sécurisé avec confirmation blockchain.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="font-medium">Total à payer:</span>
          <span className="text-lg font-bold text-orange-600">{amount.toLocaleString()} FCFA</span>
        </div>

        <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg border border-green-200">
          <Shield className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700">Paiement sécurisé avec validation serveur</span>
        </div>

        <Button 
          onClick={handlePayment}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500"
          disabled={!selectedMethod || isProcessing || isValidating || csrfLoading || !!phoneError}
        >
          {isProcessing ? "Traitement..." : "Confirmer le paiement sécurisé"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default MobilePayment;
