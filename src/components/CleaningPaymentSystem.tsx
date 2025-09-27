import React, { useState, useEffect } from 'react';
import { CreditCard, Smartphone, Banknote, Shield, CheckCircle, AlertCircle, Clock, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface PaymentMethod {
  id: string;
  type: 'card' | 'mobile_money' | 'crypto' | 'bank_transfer';
  name: string;
  icon: React.ComponentType<any>;
  available: boolean;
  fee: number; // Percentage fee
}

interface CleaningPayment {
  id: string;
  bookingId: string;
  cleaningRequestId: string;
  guestId: string;
  hostId: string;
  amount: number;
  fee: number;
  totalAmount: number;
  paymentMethod: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded' | 'auto_paid';
  timestamp: string;
  transactionId?: string;
  autoPayment?: boolean;
  propertyAddress: string;
  cleanerPayout?: number;
}

interface CleaningPaymentSystemProps {
  bookingId: string;
  cleaningRequestId: string;
  guestId: string;
  hostId: string;
  amount: number;
  propertyAddress: string;
  autoPayment?: boolean;
  onPaymentComplete?: (payment: CleaningPayment) => void;
}

export const CleaningPaymentSystem: React.FC<CleaningPaymentSystemProps> = ({
  bookingId,
  cleaningRequestId,
  guestId,
  hostId,
  amount,
  propertyAddress,
  autoPayment = false,
  onPaymentComplete
}) => {
  const [paymentMethods] = useState<PaymentMethod[]>([
    {
      id: 'card',
      type: 'card',
      name: 'Credit/Debit Card',
      icon: CreditCard,
      available: true,
      fee: 2.9
    },
    {
      id: 'tmoney',
      type: 'mobile_money',
      name: 'T-Money (Togo)',
      icon: Smartphone,
      available: true,
      fee: 1.5
    },
    {
      id: 'flooz',
      type: 'mobile_money',
      name: 'Flooz (Togo)',
      icon: Smartphone,
      available: true,
      fee: 1.2
    },
    {
      id: 'mtn_benin',
      type: 'mobile_money',
      name: 'MTN Mobile Money (Bénin)',
      icon: Smartphone,
      available: true,
      fee: 1.8
    },
    {
      id: 'moov_benin',
      type: 'mobile_money',
      name: 'Moov Money (Bénin)',
      icon: Smartphone,
      available: true,
      fee: 1.6
    },
    {
      id: 'mtn_ghana',
      type: 'mobile_money',
      name: 'MTN MoMo (Ghana)',
      icon: Smartphone,
      available: true,
      fee: 1.4
    },
    {
      id: 'vodafone_cash',
      type: 'mobile_money',
      name: 'Vodafone Cash (Ghana)',
      icon: Smartphone,
      available: true,
      fee: 1.5
    },
    {
      id: 'airteltigo_money',
      type: 'mobile_money',
      name: 'AirtelTigo Money (Ghana)',
      icon: Smartphone,
      available: true,
      fee: 1.7
    },
    {
      id: 'orange_money_ci',
      type: 'mobile_money',
      name: 'Orange Money (Côte d\'Ivoire)',
      icon: Smartphone,
      available: true,
      fee: 1.6
    },
    {
      id: 'mtn_ci',
      type: 'mobile_money',
      name: 'MTN Mobile Money (Côte d\'Ivoire)',
      icon: Smartphone,
      available: true,
      fee: 1.5
    },
    {
      id: 'orange_money_bf',
      type: 'mobile_money',
      name: 'Orange Money (Burkina Faso)',
      icon: Smartphone,
      available: true,
      fee: 1.8
    },
    {
      id: 'coris_money',
      type: 'mobile_money',
      name: 'Coris Money (Burkina Faso)',
      icon: Smartphone,
      available: true,
      fee: 2.0
    },
    {
      id: 'bitcoin',
      type: 'crypto',
      name: 'Bitcoin (BTC)',
      icon: Banknote,
      available: true,
      fee: 0.8
    },
    {
      id: 'ethereum',
      type: 'crypto',
      name: 'Ethereum (ETH)',
      icon: Banknote,
      available: true,
      fee: 1.0
    },
    {
      id: 'usdt',
      type: 'crypto',
      name: 'Tether USDT',
      icon: Banknote,
      available: true,
      fee: 0.5
    },
    {
      id: 'usdc',
      type: 'crypto',
      name: 'USD Coin (USDC)',
      icon: Banknote,
      available: true,
      fee: 0.5
    },
    {
      id: 'bank_transfer_local',
      type: 'bank_transfer',
      name: 'Virement Bancaire Local',
      icon: Banknote,
      available: true,
      fee: 0.3
    },
    {
      id: 'bank_transfer_international',
      type: 'bank_transfer',
      name: 'Virement International',
      icon: Banknote,
      available: true,
      fee: 2.5
    }
  ]);

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    phoneNumber: '',
    cryptoWallet: '',
    bankAccount: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState<CleaningPayment[]>([]);

  useEffect(() => {
    if (autoPayment) {
      // Auto-select the guest's preferred payment method for cleaning services
      const preferredMethod = paymentMethods.find(m => m.type === 'mobile_money') || paymentMethods[0];
      setSelectedPaymentMethod(preferredMethod);
      processAutoPayment(preferredMethod);
    }
    loadPaymentHistory();
  }, [autoPayment]);

  const calculateFee = (method: PaymentMethod): number => {
    return Math.round((amount * method.fee) / 100);
  };

  const calculateTotal = (method: PaymentMethod): number => {
    return amount + calculateFee(method);
  };

  const calculateCleanerPayout = (totalAmount: number): number => {
    // Cleaner gets 85% of the cleaning fee, platform keeps 15%
    return Math.round(totalAmount * 0.85);
  };

  const processAutoPayment = async (method: PaymentMethod) => {
    if (!method) return;

    setIsProcessing(true);
    
    try {
      const fee = calculateFee(method);
      const totalAmount = calculateTotal(method);
      
      // Simulate automatic payment processing using stored payment method
      await new Promise(resolve => setTimeout(resolve, 2000));

      const payment: CleaningPayment = {
        id: `clean_pay_${Date.now()}`,
        bookingId,
        cleaningRequestId,
        guestId,
        hostId,
        amount,
        fee,
        totalAmount,
        paymentMethod: method.name,
        status: 'auto_paid',
        timestamp: new Date().toISOString(),
        transactionId: `auto_${Date.now()}`,
        autoPayment: true,
        propertyAddress,
        cleanerPayout: calculateCleanerPayout(amount)
      };

      setPaymentHistory(prev => [payment, ...prev]);
      
      toast.success(
        `✅ Cleaning service payment processed automatically ($${totalAmount}). Professional cleaning has been arranged.`,
        { duration: 6000 }
      );

      onPaymentComplete?.(payment);
    } catch (error) {
      toast.error('Auto payment failed. Manual payment required.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processManualPayment = async () => {
    if (!selectedPaymentMethod) return;

    setIsProcessing(true);

    try {
      const fee = calculateFee(selectedPaymentMethod);
      const totalAmount = calculateTotal(selectedPaymentMethod);

      // Validate payment details based on method
      if (!validatePaymentDetails(selectedPaymentMethod)) {
        throw new Error('Invalid payment details');
      }

      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 3000));

      const payment: CleaningPayment = {
        id: `clean_pay_${Date.now()}`,
        bookingId,
        cleaningRequestId,
        guestId,
        hostId,
        amount,
        fee,
        totalAmount,
        paymentMethod: selectedPaymentMethod.name,
        status: 'completed',
        timestamp: new Date().toISOString(),
        transactionId: `manual_${Date.now()}`,
        autoPayment: false,
        propertyAddress,
        cleanerPayout: calculateCleanerPayout(amount)
      };

      setPaymentHistory(prev => [payment, ...prev]);
      
      toast.success(
        `✅ Payment successful! Cleaning service has been arranged and will be completed within 24 hours.`
      );

      onPaymentComplete?.(payment);
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const validatePaymentDetails = (method: PaymentMethod): boolean => {
    switch (method.type) {
      case 'card':
        return paymentDetails.cardNumber.length >= 16 && 
               paymentDetails.expiryDate.length >= 5 && 
               paymentDetails.cvv.length >= 3;
      case 'mobile_money':
        return paymentDetails.phoneNumber.length >= 10;
      case 'crypto':
        return paymentDetails.cryptoWallet.length >= 26;
      case 'bank_transfer':
        return paymentDetails.bankAccount.length >= 10;
      default:
        return false;
    }
  };

  const loadPaymentHistory = async () => {
    // Simulate loading payment history
    const mockHistory: CleaningPayment[] = [
      {
        id: 'pay_001',
        bookingId: 'booking_001',
        cleaningRequestId: 'clean_001',
        guestId: 'guest_001',
        hostId: 'host_001',
        amount: 150,
        fee: 4,
        totalAmount: 154,
        paymentMethod: 'Mobile Money',
        status: 'completed',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        transactionId: 'auto_1727279234',
        autoPayment: true,
        propertyAddress: '123 Main St, New York',
        cleanerPayout: 128
      }
    ];

    setPaymentHistory(mockHistory.filter(p => p.guestId === guestId));
  };

  const renderPaymentMethodForm = () => {
    if (!selectedPaymentMethod) return null;

    switch (selectedPaymentMethod.type) {
      case 'card':
        return (
          <div className="space-y-4">
            <Input
              placeholder="Card Number"
              value={paymentDetails.cardNumber}
              onChange={(e) => setPaymentDetails(prev => ({ ...prev, cardNumber: e.target.value }))}
              maxLength={19}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="MM/YY"
                value={paymentDetails.expiryDate}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, expiryDate: e.target.value }))}
                maxLength={5}
              />
              <Input
                placeholder="CVV"
                value={paymentDetails.cvv}
                onChange={(e) => setPaymentDetails(prev => ({ ...prev, cvv: e.target.value }))}
                maxLength={4}
                type="password"
              />
            </div>
          </div>
        );

      case 'mobile_money':
        return (
          <div className="space-y-4">
            <Input
              placeholder="Phone Number (+XXX XXXXXXX)"
              value={paymentDetails.phoneNumber}
              onChange={(e) => setPaymentDetails(prev => ({ ...prev, phoneNumber: e.target.value }))}
            />
            <p className="text-sm text-gray-600">
              You will receive a payment request on your mobile money account
            </p>
          </div>
        );

      case 'crypto':
        return (
          <div className="space-y-4">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select Cryptocurrency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="btc">Bitcoin (BTC)</SelectItem>
                <SelectItem value="eth">Ethereum (ETH)</SelectItem>
                <SelectItem value="usdt">Tether (USDT)</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Wallet Address"
              value={paymentDetails.cryptoWallet}
              onChange={(e) => setPaymentDetails(prev => ({ ...prev, cryptoWallet: e.target.value }))}
            />
          </div>
        );

      case 'bank_transfer':
        return (
          <div className="space-y-4">
            <Input
              placeholder="Bank Account Number"
              value={paymentDetails.bankAccount}
              onChange={(e) => setPaymentDetails(prev => ({ ...prev, bankAccount: e.target.value }))}
            />
            <p className="text-sm text-gray-600">
              Bank transfer may take 1-3 business days to process
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'auto_paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'auto_paid':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Cleaning Service Payment</h2>
        <p className="text-gray-600">{propertyAddress}</p>
      </div>

      {autoPayment ? (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Shield className="h-5 w-5" />
              Automatic Payment Processing
            </CardTitle>
            <CardDescription>
              Your cleaning service payment is being processed automatically using your stored payment method
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 bg-white rounded-lg">
              <div>
                <p className="font-medium">Cleaning Service Fee</p>
                <p className="text-sm text-gray-600">Professional cleaning after checkout</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">${amount}</p>
                {isProcessing && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Clock className="h-4 w-4 animate-spin" />
                    Processing...
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Payment Details
            </CardTitle>
            <CardDescription>
              Choose your preferred payment method for the cleaning service
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Payment Methods */}
            <div>
              <h3 className="font-medium mb-3">Payment Method</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {paymentMethods.map(method => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPaymentMethod(method)}
                    className={`p-4 border rounded-lg text-left transition-colors ${
                      selectedPaymentMethod?.id === method.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${!method.available ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!method.available}
                  >
                    <div className="flex items-center gap-3">
                      <method.icon className="h-5 w-5" />
                      <div>
                        <p className="font-medium">{method.name}</p>
                        <p className="text-sm text-gray-600">Fee: {method.fee}%</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Form */}
            {selectedPaymentMethod && (
              <div>
                <h3 className="font-medium mb-3">Payment Information</h3>
                {renderPaymentMethodForm()}
              </div>
            )}

            {/* Payment Summary */}
            {selectedPaymentMethod && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-medium mb-3">Payment Summary</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Cleaning Service</span>
                    <span>${amount}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Processing Fee ({selectedPaymentMethod.fee}%)</span>
                    <span>${calculateFee(selectedPaymentMethod)}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between font-bold">
                    <span>Total</span>
                    <span>${calculateTotal(selectedPaymentMethod)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Button */}
            {selectedPaymentMethod && (
              <Button
                onClick={processManualPayment}
                disabled={isProcessing || !validatePaymentDetails(selectedPaymentMethod)}
                className="w-full"
                size="lg"
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 animate-spin" />
                    Processing Payment...
                  </div>
                ) : (
                  `Pay $${calculateTotal(selectedPaymentMethod)}`
                )}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      {paymentHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>Previous cleaning service payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {paymentHistory.map(payment => (
                <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(payment.status)}
                    <div>
                      <p className="font-medium">{payment.propertyAddress}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(payment.timestamp).toLocaleDateString()} • {payment.paymentMethod}
                        {payment.autoPayment && ' (Auto)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${payment.totalAmount}</p>
                    <Badge className={getStatusColor(payment.status)}>
                      {payment.status === 'auto_paid' ? 'Auto Paid' : payment.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CleaningPaymentSystem;