
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Smartphone, CreditCard, Banknote, Shield, Clock, CheckCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const EnhancedMobilePayment = ({ amount, country = 'togo', bookingId }: { amount: number; country?: string; bookingId?: string }) => {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentStep, setPaymentStep] = useState('select'); // select, processing, success
  const [installmentPlan, setInstallmentPlan] = useState('full');
  const { toast } = useToast();

  const paymentMethodsByCountry = {
    togo: [
      { id: 'tmoney', name: 'T-Money', icon: '📱', color: 'bg-blue-500', fee: 1.5 },
      { id: 'mixx', name: 'Mixx by YAS', icon: '💳', color: 'bg-green-500', fee: 1.2 },
      { id: 'flooz', name: 'FLOOZ', icon: '📲', color: 'bg-orange-500', fee: 1.8 },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500', fee: 0.5 },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500', fee: 0 },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500', fee: 2.9 },
      { id: 'agent', name: 'Agent de paiement', icon: '🏪', color: 'bg-teal-500', fee: 2.0 }
    ],
    benin: [
      { id: 'mtn', name: 'MTN Mobile Money', icon: '📱', color: 'bg-yellow-500', fee: 1.5 },
      { id: 'moov', name: 'Moov Money', icon: '💳', color: 'bg-blue-500', fee: 1.3 },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500', fee: 0.5 },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500', fee: 0 },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500', fee: 2.9 },
      { id: 'agent', name: 'Agent de paiement', icon: '🏪', color: 'bg-teal-500', fee: 2.0 }
    ],
    burkinafaso: [
      { id: 'orange', name: 'Orange Money', icon: '📱', color: 'bg-orange-500', fee: 1.4 },
      { id: 'moov', name: 'Moov Money', icon: '💳', color: 'bg-blue-500', fee: 1.3 },
      { id: 'coris', name: 'Coris Money', icon: '📲', color: 'bg-green-500', fee: 1.6 },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500', fee: 0.5 },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500', fee: 0 },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500', fee: 2.9 },
      { id: 'agent', name: 'Agent de paiement', icon: '🏪', color: 'bg-teal-500', fee: 2.0 }
    ],
    ghana: [
      { id: 'mtn', name: 'MTN Mobile Money', icon: '📱', color: 'bg-yellow-500', fee: 1.0 },
      { id: 'vodafone', name: 'Vodafone Cash', icon: '💳', color: 'bg-red-500', fee: 1.2 },
      { id: 'airteltigo', name: 'AirtelTigo Money', icon: '📲', color: 'bg-green-500', fee: 1.1 },
      { id: 'zeepay', name: 'Zeepay', icon: '⚡', color: 'bg-indigo-500', fee: 0.8 },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500', fee: 0.5 },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500', fee: 0 },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500', fee: 2.9 },
      { id: 'agent', name: 'Agent de paiement', icon: '🏪', color: 'bg-teal-500', fee: 2.0 }
    ],
    ivorycoast: [
      { id: 'orange', name: 'Orange Money', icon: '📱', color: 'bg-orange-500', fee: 1.3 },
      { id: 'mtn', name: 'MTN Mobile Money', icon: '💳', color: 'bg-yellow-500', fee: 1.5 },
      { id: 'moov', name: 'Moov Money', icon: '📲', color: 'bg-blue-500', fee: 1.4 },
      { id: 'wave', name: 'Wave', icon: '🌊', color: 'bg-cyan-500', fee: 0.5 },
      { id: 'crypto', name: 'Cryptomonnaie', icon: '₿', color: 'bg-amber-500', fee: 0.5 },
      { id: 'cash', name: 'Paiement en espèces', icon: '💵', color: 'bg-gray-500', fee: 0 },
      { id: 'stripe', name: 'Carte bancaire', icon: '💳', color: 'bg-purple-500', fee: 2.9 },
      { id: 'agent', name: 'Agent de paiement', icon: '🏪', color: 'bg-teal-500', fee: 2.0 }
    ]
  };

  const installmentOptions = [
    { id: 'full', label: 'Paiement complet', multiplier: 1 },
    { id: '2x', label: '2 versements', multiplier: 1.02 },
    { id: '3x', label: '3 versements', multiplier: 1.05 },
    { id: '4x', label: '4 versements', multiplier: 1.08 }
  ];

  const paymentMethods = paymentMethodsByCountry[country] || paymentMethodsByCountry.togo;
  const selectedPaymentMethod = paymentMethods.find(m => m.id === selectedMethod);
  const selectedInstallment = installmentOptions.find(i => i.id === installmentPlan);
  
  const totalAmount = amount * (selectedInstallment?.multiplier || 1);
  const fee = selectedPaymentMethod ? (totalAmount * selectedPaymentMethod.fee / 100) : 0;
  const finalAmount = totalAmount + fee;

  const validatePhoneNumber = (phone: string, country: string): boolean => {
    const cleanPhone = phone.replace(/\s+/g, '');
    const countryPatterns = {
      'togo': /^(\+228|228)?[70-9]\d{7}$/,
      'benin': /^(\+229|229)?[0-9]\d{7}$/,
      'burkinafaso': /^(\+226|226)?[0-9]\d{7}$/,
      'ghana': /^(\+233|233)?[2-5]\d{8}$/,
      'ivorycoast': /^(\+225|225)?[0-9]\d{8}$/
    };
    
    return countryPatterns[country as keyof typeof countryPatterns]?.test(cleanPhone) || false;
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

    if (selectedMethod !== 'cash' && selectedMethod !== 'stripe' && selectedMethod !== 'agent' && selectedMethod !== 'crypto') {
      if (!phoneNumber) {
        toast({
          title: "Erreur",
          description: "Veuillez entrer votre numéro de téléphone",
          variant: "destructive"
        });
        return;
      }

      if (!validatePhoneNumber(phoneNumber, country)) {
        toast({
          title: "Numéro invalide",
          description: "Veuillez entrer un numéro de téléphone valide",
          variant: "destructive"
        });
        return;
      }
    }

    // Validate amount
    if (!amount || amount <= 0) {
      toast({
        title: "Erreur",
        description: "Montant invalide",
        variant: "destructive"
      });
      return;
    }

    setPaymentStep('processing');
    
    // Simulate payment processing
    setTimeout(() => {
      setPaymentStep('success');
      toast({
        title: "Paiement réussi",
        description: `Paiement de ${finalAmount.toLocaleString()} FCFA confirmé`
      });
    }, 3000);
  };

  if (paymentStep === 'processing') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold mb-2">Traitement du paiement...</h3>
          <p className="text-gray-600">Veuillez patienter, votre paiement est en cours de traitement.</p>
        </CardContent>
      </Card>
    );
  }

  if (paymentStep === 'success') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-green-600">Paiement confirmé!</h3>
          <p className="text-gray-600 mb-4">Votre réservation est confirmée.</p>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700">Référence: #{bookingId || 'WZ' + Date.now()}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" />
          Paiement sécurisé
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Payment Method Selection */}
        <div className="space-y-3">
          <h4 className="font-medium">Choisir le mode de paiement</h4>
          <div className="grid grid-cols-1 gap-2">
            {paymentMethods.map((method) => (
              <Button
                key={method.id}
                variant={selectedMethod === method.id ? "default" : "outline"}
                className={`justify-between h-auto p-4 ${selectedMethod === method.id ? method.color : ''}`}
                onClick={() => setSelectedMethod(method.id)}
              >
                <div className="flex items-center">
                  <span className="text-lg mr-3">{method.icon}</span>
                  <div className="text-left">
                    <div className="font-medium">{method.name}</div>
                    <div className="text-xs opacity-80">
                      {method.fee > 0 ? `Frais: ${method.fee}%` : 'Sans frais'}
                    </div>
                  </div>
                </div>
                {method.id === 'cash' && <Badge variant="secondary" className="text-xs">À l'arrivée</Badge>}
                {method.id === 'agent' && <Badge variant="secondary" className="text-xs">Points de vente</Badge>}
                {method.id === 'crypto' && <Badge variant="secondary" className="text-xs">Blockchain</Badge>}
              </Button>
            ))}
          </div>
        </div>

        {/* Installment Options */}
        <div className="space-y-3">
          <h4 className="font-medium">Options de paiement</h4>
          <Select value={installmentPlan} onValueChange={setInstallmentPlan}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {installmentOptions.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                  {option.multiplier > 1 && (
                    <span className="ml-2 text-xs text-orange-600">
                      (+{((option.multiplier - 1) * 100).toFixed(1)}%)
                    </span>
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Phone Number Input */}
        {selectedMethod && selectedMethod !== 'cash' && selectedMethod !== 'stripe' && selectedMethod !== 'agent' && selectedMethod !== 'crypto' && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Numéro de téléphone</label>
            <Input
              placeholder={`Ex: +${country === 'benin' ? '229' : country === 'burkinafaso' ? '226' : country === 'ghana' ? '233' : country === 'ivorycoast' ? '225' : '228'} XX XX XX XX`}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>
        )}

        {/* Crypto Payment Info */}
        {selectedMethod === 'crypto' && (
          <div className="space-y-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-lg">₿</span>
              <span className="font-medium">Paiement Cryptomonnaie</span>
            </div>
            <p className="text-sm text-gray-600">
              Bitcoin, Ethereum, USDT supportés. Frais réduits (0.5%) et confirmation rapide.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-700">
              <span>•</span>
              <span>Paiement sécurisé par la blockchain</span>
            </div>
          </div>
        )}

        {/* Payment Summary */}
        <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between text-sm">
            <span>Montant de base:</span>
            <span>{amount.toLocaleString()} FCFA</span>
          </div>
          {selectedInstallment && selectedInstallment.multiplier > 1 && (
            <div className="flex justify-between text-sm text-orange-600">
              <span>Frais échelonnement:</span>
              <span>+{((totalAmount - amount)).toLocaleString()} FCFA</span>
            </div>
          )}
          {fee > 0 && (
            <div className="flex justify-between text-sm text-orange-600">
              <span>Frais de transaction:</span>
              <span>+{fee.toLocaleString()} FCFA</span>
            </div>
          )}
          <div className="border-t pt-2">
            <div className="flex justify-between font-bold">
              <span>Total à payer:</span>
              <span className="text-orange-600">{finalAmount.toLocaleString()} FCFA</span>
            </div>
          </div>
        </div>

        {/* Security Info */}
        <div className="flex items-center text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
          <Shield className="h-4 w-4 mr-2 text-blue-600" />
          <span>Paiement 100% sécurisé - Remboursement garanti si annulation par l'hôte</span>
        </div>

        <Button 
          onClick={handlePayment}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500"
          disabled={!selectedMethod}
        >
          {selectedMethod === 'cash' ? 'Confirmer la réservation' : 'Procéder au paiement'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default EnhancedMobilePayment;
