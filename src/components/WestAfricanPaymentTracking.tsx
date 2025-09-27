import React, { useState, useEffect } from 'react';
import { Smartphone, CreditCard, Bitcoin, Banknote, TrendingUp, Eye, AlertCircle, CheckCircle, Clock, DollarSign } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface PaymentTransaction {
  id: string;
  type: 'mobile_money' | 'crypto' | 'bank_transfer' | 'card';
  method: string;
  amount: number;
  fee: number;
  totalAmount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  timestamp: string;
  country: string;
  provider: string;
  transactionId: string;
  bookingId?: string;
  userId: string;
  hostId: string;
  description: string;
  exchangeRate?: number;
  cryptoAmount?: number;
  cryptoCurrency?: string;
  riskLevel: 'low' | 'medium' | 'high';
  verified: boolean;
  trackingData: {
    ipAddress?: string;
    userAgent?: string;
    location?: string;
    deviceFingerprint?: string;
  };
}

interface PaymentAnalytics {
  totalVolume: number;
  totalTransactions: number;
  successRate: number;
  averageAmount: number;
  topPaymentMethod: string;
  topCountry: string;
  fraudulentTransactions: number;
  pendingAmount: number;
  dailyVolume: Array<{ date: string; volume: number; transactions: number }>;
  countryBreakdown: Array<{ country: string; volume: number; percentage: number }>;
  methodBreakdown: Array<{ method: string; volume: number; percentage: number; fee: number }>;
}

interface WestAfricanPaymentTrackingProps {
  isAdminView?: boolean;
  hostId?: string;
  timeRange?: 'today' | 'week' | 'month' | 'year';
}

const WestAfricanPaymentTracking: React.FC<WestAfricanPaymentTrackingProps> = ({
  isAdminView = false,
  hostId,
  timeRange = 'month'
}) => {
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [analytics, setAnalytics] = useState<PaymentAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const westAfricanCountries = [
    { code: 'TG', name: 'Togo', flag: '🇹🇬', currency: 'FCFA' },
    { code: 'BJ', name: 'Bénin', flag: '🇧🇯', currency: 'FCFA' },
    { code: 'GH', name: 'Ghana', flag: '🇬🇭', currency: 'GHS' },
    { code: 'CI', name: 'Côte d\'Ivoire', flag: '🇨🇮', currency: 'FCFA' },
    { code: 'BF', name: 'Burkina Faso', flag: '🇧🇫', currency: 'FCFA' }
  ];

  const paymentMethods = {
    'tmoney': { name: 'T-Money', icon: '📱', country: 'TG', type: 'mobile_money' },
    'flooz': { name: 'Flooz', icon: '💳', country: 'TG', type: 'mobile_money' },
    'mtn_benin': { name: 'MTN MoMo', icon: '📱', country: 'BJ', type: 'mobile_money' },
    'moov_benin': { name: 'Moov Money', icon: '📲', country: 'BJ', type: 'mobile_money' },
    'mtn_ghana': { name: 'MTN MoMo', icon: '📱', country: 'GH', type: 'mobile_money' },
    'vodafone_cash': { name: 'Vodafone Cash', icon: '📱', country: 'GH', type: 'mobile_money' },
    'orange_money_ci': { name: 'Orange Money', icon: '🧡', country: 'CI', type: 'mobile_money' },
    'mtn_ci': { name: 'MTN MoMo', icon: '📱', country: 'CI', type: 'mobile_money' },
    'orange_money_bf': { name: 'Orange Money', icon: '🧡', country: 'BF', type: 'mobile_money' },
    'coris_money': { name: 'Coris Money', icon: '🏦', country: 'BF', type: 'mobile_money' },
    'bitcoin': { name: 'Bitcoin', icon: '₿', country: 'GLOBAL', type: 'crypto' },
    'ethereum': { name: 'Ethereum', icon: 'Ξ', country: 'GLOBAL', type: 'crypto' },
    'usdt': { name: 'USDT', icon: '₮', country: 'GLOBAL', type: 'crypto' },
    'bank_transfer': { name: 'Bank Transfer', icon: '🏦', country: 'ALL', type: 'bank_transfer' }
  };

  useEffect(() => {
    loadMockData();
  }, [timeRange, selectedCountry, selectedMethod]);

  const loadMockData = async () => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate mock transactions
    const mockTransactions: PaymentTransaction[] = [
      {
        id: 'tx_001',
        type: 'mobile_money',
        method: 'tmoney',
        amount: 45000,
        fee: 675,
        totalAmount: 45675,
        currency: 'FCFA',
        status: 'completed',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        country: 'TG',
        provider: 'Togocom',
        transactionId: 'TM_001_456789',
        bookingId: 'booking_123',
        userId: 'user_001',
        hostId: 'host_001',
        description: 'Réservation appartement Lomé',
        riskLevel: 'low',
        verified: true,
        trackingData: {
          ipAddress: '196.216.xxx.xxx',
          location: 'Lomé, Togo'
        }
      },
      {
        id: 'tx_002',
        type: 'crypto',
        method: 'bitcoin',
        amount: 85000,
        fee: 680,
        totalAmount: 85680,
        currency: 'FCFA',
        cryptoAmount: 0.002156,
        cryptoCurrency: 'BTC',
        exchangeRate: 39500000,
        status: 'processing',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        country: 'GH',
        provider: 'Binance',
        transactionId: 'BTC_789456123',
        userId: 'user_002',
        hostId: 'host_002',
        description: 'Location voiture Accra',
        riskLevel: 'medium',
        verified: false,
        trackingData: {
          ipAddress: '154.160.xxx.xxx',
          location: 'Accra, Ghana'
        }
      },
      {
        id: 'tx_003',
        type: 'mobile_money',
        method: 'orange_money_ci',
        amount: 65000,
        fee: 1040,
        totalAmount: 66040,
        currency: 'FCFA',
        status: 'failed',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        country: 'CI',
        provider: 'Orange',
        transactionId: 'OM_CI_123789',
        userId: 'user_003',
        hostId: 'host_003',
        description: 'Paiement restaurant Abidjan',
        riskLevel: 'high',
        verified: false,
        trackingData: {
          ipAddress: '41.223.xxx.xxx',
          location: 'Abidjan, Côte d\'Ivoire'
        }
      },
      {
        id: 'tx_004',
        type: 'mobile_money',
        method: 'mtn_ghana',
        amount: 120,
        fee: 1.68,
        totalAmount: 121.68,
        currency: 'GHS',
        status: 'completed',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        country: 'GH',
        provider: 'MTN',
        transactionId: 'MTN_GH_456123',
        bookingId: 'booking_456',
        userId: 'user_004',
        hostId: 'host_004',
        description: 'Services nettoyage Kumasi',
        riskLevel: 'low',
        verified: true,
        trackingData: {
          ipAddress: '154.160.xxx.xxx',
          location: 'Kumasi, Ghana'
        }
      },
      {
        id: 'tx_005',
        type: 'crypto',
        method: 'usdt',
        amount: 95000,
        fee: 475,
        totalAmount: 95475,
        currency: 'FCFA',
        cryptoAmount: 155.75,
        cryptoCurrency: 'USDT',
        exchangeRate: 610,
        status: 'completed',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        country: 'BF',
        provider: 'Binance',
        transactionId: 'USDT_987654321',
        bookingId: 'booking_789',
        userId: 'user_005',
        hostId: 'host_005',
        description: 'Logement Ouagadougou',
        riskLevel: 'low',
        verified: true,
        trackingData: {
          ipAddress: '41.138.xxx.xxx',
          location: 'Ouagadougou, Burkina Faso'
        }
      }
    ];

    // Generate analytics
    const mockAnalytics: PaymentAnalytics = {
      totalVolume: 320200,
      totalTransactions: 245,
      successRate: 94.7,
      averageAmount: 52460,
      topPaymentMethod: 'T-Money',
      topCountry: 'Togo',
      fraudulentTransactions: 3,
      pendingAmount: 125000,
      dailyVolume: [
        { date: '2024-01-15', volume: 145000, transactions: 12 },
        { date: '2024-01-16', volume: 189000, transactions: 18 },
        { date: '2024-01-17', volume: 167000, transactions: 15 },
        { date: '2024-01-18', volume: 203000, transactions: 22 },
        { date: '2024-01-19', volume: 178000, transactions: 16 },
        { date: '2024-01-20', volume: 234000, transactions: 25 },
        { date: '2024-01-21', volume: 198000, transactions: 19 }
      ],
      countryBreakdown: [
        { country: 'Togo', volume: 156000, percentage: 48.8 },
        { country: 'Ghana', volume: 89000, percentage: 27.8 },
        { country: 'Côte d\'Ivoire', volume: 45000, percentage: 14.1 },
        { country: 'Burkina Faso', volume: 20200, percentage: 6.3 },
        { country: 'Bénin', volume: 10000, percentage: 3.1 }
      ],
      methodBreakdown: [
        { method: 'Mobile Money', volume: 189000, percentage: 59.0, fee: 1.6 },
        { method: 'Cryptocurrency', volume: 95000, percentage: 29.7, fee: 0.8 },
        { method: 'Bank Transfer', volume: 25200, percentage: 7.9, fee: 2.1 },
        { method: 'Card Payment', volume: 11000, percentage: 3.4, fee: 2.9 }
      ]
    };

    setTransactions(mockTransactions);
    setAnalytics(mockAnalytics);
    setIsLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      case 'failed': return 'text-red-600 bg-red-50';
      case 'cancelled': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'processing': return <Clock className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'failed': return <AlertCircle className="h-4 w-4" />;
      case 'cancelled': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    const methodInfo = paymentMethods[method as keyof typeof paymentMethods];
    return methodInfo?.icon || '💳';
  };

  const getCountryFlag = (countryCode: string) => {
    const country = westAfricanCountries.find(c => c.code === countryCode);
    return country?.flag || '🌍';
  };

  const formatAmount = (amount: number, currency: string) => {
    return `${amount.toLocaleString()} ${currency}`;
  };

  const renderOverviewCards = () => {
    if (!analytics) return null;

    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Volume Total</p>
                <p className="text-2xl font-bold">{analytics.totalVolume.toLocaleString()} FCFA</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Transactions</p>
                <p className="text-2xl font-bold">{analytics.totalTransactions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Taux de Succès</p>
                <p className="text-2xl font-bold">{analytics.successRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Transactions Frauduleuses</p>
                <p className="text-2xl font-bold">{analytics.fraudulentTransactions}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderAnalytics = () => {
    if (!analytics) return null;

    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Répartition par Pays</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.countryBreakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{getCountryFlag(westAfricanCountries.find(c => c.name === item.country)?.code || '')}</span>
                    <span className="font-medium">{item.country}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Progress value={item.percentage} className="w-20" />
                    <span className="text-sm font-medium">{item.percentage}%</span>
                    <span className="text-sm text-muted-foreground">
                      {item.volume.toLocaleString()} FCFA
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Méthodes de Paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.methodBreakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {item.method === 'Mobile Money' ? '📱' : 
                       item.method === 'Cryptocurrency' ? '₿' :
                       item.method === 'Bank Transfer' ? '🏦' : '💳'}
                    </span>
                    <span className="font-medium">{item.method}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Progress value={item.percentage} className="w-20" />
                    <span className="text-sm font-medium">{item.percentage}%</span>
                    <Badge variant="outline" className="text-xs">
                      {item.fee}% frais
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderTransactionsList = () => {
    const filteredTransactions = transactions.filter(tx => {
      const matchesCountry = selectedCountry === 'all' || tx.country === selectedCountry;
      const matchesMethod = selectedMethod === 'all' || tx.method === selectedMethod;
      const matchesSearch = searchQuery === '' || 
        tx.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesCountry && matchesMethod && matchesSearch;
    });

    return (
      <div className="space-y-4">
        <div className="flex gap-4 items-center">
          <Input
            placeholder="Rechercher transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          
          <Select value={selectedCountry} onValueChange={setSelectedCountry}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Pays" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les pays</SelectItem>
              {westAfricanCountries.map(country => (
                <SelectItem key={country.code} value={country.code}>
                  {country.flag} {country.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedMethod} onValueChange={setSelectedMethod}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Méthode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les méthodes</SelectItem>
              <SelectItem value="mobile_money">Mobile Money</SelectItem>
              <SelectItem value="crypto">Cryptocurrency</SelectItem>
              <SelectItem value="bank_transfer">Virement bancaire</SelectItem>
              <SelectItem value="card">Carte bancaire</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          {filteredTransactions.map(transaction => (
            <Card key={transaction.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-2xl">
                      {getPaymentMethodIcon(transaction.method)}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{transaction.description}</h4>
                        <Badge className={getStatusColor(transaction.status)}>
                          {getStatusIcon(transaction.status)}
                          <span className="ml-1 capitalize">{transaction.status}</span>
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span>{getCountryFlag(transaction.country)} {transaction.country}</span>
                        <span>ID: {transaction.transactionId}</span>
                        <span>{new Date(transaction.timestamp).toLocaleString('fr-FR')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-lg">
                      {formatAmount(transaction.totalAmount, transaction.currency)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Frais: {formatAmount(transaction.fee, transaction.currency)}
                    </div>
                    {transaction.cryptoAmount && (
                      <div className="text-xs text-blue-600">
                        {transaction.cryptoAmount} {transaction.cryptoCurrency}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Badge className={getRiskLevelColor(transaction.riskLevel)}>
                      Risque: {transaction.riskLevel}
                    </Badge>
                    
                    {transaction.verified && (
                      <Badge className="text-green-600 bg-green-50">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Vérifié
                      </Badge>
                    )}
                    
                    <span className="text-xs text-muted-foreground">
                      {transaction.trackingData.location}
                    </span>
                  </div>

                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-1" />
                    Détails
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Clock className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Chargement des données de paiement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Suivi des Paiements - Afrique de l'Ouest</h2>
          <p className="text-muted-foreground">
            Surveillance et analyse des flux monétaires régionaux
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={() => {}}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Aujourd'hui</SelectItem>
              <SelectItem value="week">7 jours</SelectItem>
              <SelectItem value="month">30 jours</SelectItem>
              <SelectItem value="year">1 an</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline">
            Exporter
          </Button>
        </div>
      </div>

      {renderOverviewCards()}

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList>
          <TabsTrigger value="transactions">Transactions ({transactions.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analyses</TabsTrigger>
          <TabsTrigger value="fraud">Détection Fraude</TabsTrigger>
          <TabsTrigger value="reports">Rapports</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-6">
          {renderTransactionsList()}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {renderAnalytics()}
        </TabsContent>

        <TabsContent value="fraud" className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <p>Système de détection de fraude pour les paiements West Africa</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <p>Rapports détaillés et export des données</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WestAfricanPaymentTracking;