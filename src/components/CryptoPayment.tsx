import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Copy, ExternalLink, CheckCircle, AlertCircle, QrCode } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface CryptoPaymentProps {
  amount: number;
  onPaymentComplete?: (transactionHash: string) => void;
  onCancel?: () => void;
}

const CryptoPayment: React.FC<CryptoPaymentProps> = ({ amount, onPaymentComplete, onCancel }) => {
  const [selectedCrypto, setSelectedCrypto] = useState('bitcoin');
  const [paymentAddress, setPaymentAddress] = useState('');
  const [transactionHash, setTransactionHash] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'confirming' | 'confirmed' | 'failed'>('pending');
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes
  const { toast } = useToast();

  const cryptoOptions = [
    {
      id: 'bitcoin',
      name: 'Bitcoin',
      symbol: 'BTC',
      icon: '₿',
      color: 'bg-orange-500',
      rate: 0.0000015, // Example rate: 1 FCFA = 0.0000015 BTC
      network: 'Bitcoin',
      confirmations: 1
    },
    {
      id: 'ethereum',
      name: 'Ethereum', 
      symbol: 'ETH',
      icon: 'Ξ',
      color: 'bg-purple-500',
      rate: 0.000000025, // Example rate: 1 FCFA = 0.000000025 ETH
      network: 'Ethereum',
      confirmations: 12
    },
    {
      id: 'usdt',
      name: 'Tether USDT',
      symbol: 'USDT',
      icon: '₮',
      color: 'bg-green-500',
      rate: 0.00167, // Example rate: 1 FCFA = 0.00167 USDT
      network: 'Ethereum (ERC-20)',
      confirmations: 12
    }
  ];

  const selectedCryptoInfo = cryptoOptions.find(crypto => crypto.id === selectedCrypto);
  const cryptoAmount = selectedCryptoInfo ? (amount * selectedCryptoInfo.rate).toFixed(8) : '0';

  // Generate mock payment address (in real app, this would come from your crypto payment processor)
  useEffect(() => {
    const generateAddress = () => {
      const addresses = {
        bitcoin: '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2',
        ethereum: '0x742d35Cc6634C0532925a3b8D404fddBF1F0b7E',
        usdt: '0x742d35Cc6634C0532925a3b8D404fddBF1F0b7E'
      };
      setPaymentAddress(addresses[selectedCrypto as keyof typeof addresses]);
    };

    generateAddress();
  }, [selectedCrypto]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 0) {
          clearInterval(timer);
          setPaymentStatus('failed');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copié!",
      description: "Adresse copiée dans le presse-papiers"
    });
  };

  const handleTransactionSubmit = () => {
    if (!transactionHash) {
      toast({
        title: "Erreur",
        description: "Veuillez entrer le hash de transaction",
        variant: "destructive"
      });
      return;
    }

    setPaymentStatus('confirming');
    
    // Simulate confirmation process
    setTimeout(() => {
      setPaymentStatus('confirmed');
      toast({
        title: "Paiement confirmé!",
        description: "Votre transaction crypto a été confirmée"
      });
      onPaymentComplete?.(transactionHash);
    }, 3000);
  };

  if (paymentStatus === 'confirmed') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-green-600">Paiement crypto confirmé!</h3>
          <p className="text-gray-600 mb-4">
            Votre paiement de {cryptoAmount} {selectedCryptoInfo?.symbol} a été confirmé.
          </p>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-700">Transaction: {transactionHash}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (paymentStatus === 'failed') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2 text-red-600">Paiement expiré</h3>
          <p className="text-gray-600 mb-4">
            Le délai de paiement a expiré. Veuillez recommencer.
          </p>
          <Button onClick={onCancel} variant="outline">
            Retour aux modes de paiement
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (paymentStatus === 'confirming') {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold mb-2">Confirmation en cours...</h3>
          <p className="text-gray-600">
            Attente de {selectedCryptoInfo?.confirmations} confirmations sur le réseau {selectedCryptoInfo?.network}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="text-lg">₿</span>
          Paiement Crypto
          <Badge variant="secondary" className="ml-auto">
            {formatTime(timeRemaining)}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Crypto Selection */}
        <div className="space-y-3">
          <h4 className="font-medium">Choisir la cryptomonnaie</h4>
          <div className="grid grid-cols-1 gap-2">
            {cryptoOptions.map((crypto) => (
              <Button
                key={crypto.id}
                variant={selectedCrypto === crypto.id ? "default" : "outline"}
                className={`justify-between h-auto p-4 ${selectedCrypto === crypto.id ? crypto.color : ''}`}
                onClick={() => setSelectedCrypto(crypto.id)}
              >
                <div className="flex items-center">
                  <span className="text-lg mr-3">{crypto.icon}</span>
                  <div className="text-left">
                    <div className="font-medium">{crypto.name}</div>
                    <div className="text-xs opacity-80">{crypto.network}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{crypto.symbol}</div>
                  <div className="text-xs opacity-80">
                    {(amount * crypto.rate).toFixed(8)}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Payment Details */}
        <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <h4 className="font-semibold mb-2">Montant à envoyer</h4>
            <div className="text-2xl font-bold text-orange-600">
              {cryptoAmount} {selectedCryptoInfo?.symbol}
            </div>
            <div className="text-sm text-gray-600">
              ≈ {amount.toLocaleString()} FCFA
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Adresse de paiement</label>
            <div className="flex items-center gap-2">
              <Input 
                value={paymentAddress} 
                readOnly 
                className="font-mono text-sm"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(paymentAddress)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center p-4 bg-white rounded border-2 border-dashed">
            <QrCode className="h-16 w-16 text-gray-400" />
            <div className="ml-4 text-sm text-gray-600">
              QR Code<br />
              <span className="text-xs">(scan pour payer)</span>
            </div>
          </div>
        </div>

        {/* Transaction Hash Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Hash de transaction (après envoi)</label>
          <Input
            placeholder="Entrez le hash de votre transaction"
            value={transactionHash}
            onChange={(e) => setTransactionHash(e.target.value)}
            className="font-mono text-sm"
          />
          <p className="text-xs text-gray-500">
            Copiez le hash de transaction depuis votre portefeuille crypto
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 p-4 rounded-lg space-y-2">
          <h5 className="font-medium text-blue-800">Instructions:</h5>
          <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
            <li>Envoyez exactement {cryptoAmount} {selectedCryptoInfo?.symbol} à l'adresse ci-dessus</li>
            <li>Copiez le hash de transaction depuis votre portefeuille</li>
            <li>Collez le hash ci-dessus et cliquez sur "Vérifier"</li>
            <li>Attendez la confirmation sur la blockchain</li>
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1"
          >
            Annuler
          </Button>
          <Button
            onClick={handleTransactionSubmit}
            disabled={!transactionHash}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500"
          >
            Vérifier le paiement
          </Button>
        </div>

        {/* Warning */}
        <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium">Important:</p>
            <p>Envoyez uniquement {selectedCryptoInfo?.symbol} sur le réseau {selectedCryptoInfo?.network}. 
            Tout autre token ou réseau entraînera une perte définitive de fonds.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CryptoPayment;