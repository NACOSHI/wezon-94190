import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Crown, 
  Gift, 
  Star, 
  Wallet, 
  TrendingUp, 
  Sparkles,
  Check,
  ArrowRight,
  Plane,
  Car,
  Home,
  Utensils,
  Percent,
  Trophy,
  Users
} from "lucide-react";

interface LoyaltyTier {
  name: string;
  minPoints: number;
  maxPoints: number;
  color: string;
  benefits: string[];
  icon: React.ReactNode;
  cashbackRate: number;
}

const tiers: LoyaltyTier[] = [
  {
    name: 'Bronze',
    minPoints: 0,
    maxPoints: 999,
    color: 'from-amber-600 to-amber-800',
    icon: <Star className="h-5 w-5" />,
    cashbackRate: 2,
    benefits: ['2% cashback en points FCFA', 'Accès aux offres exclusives', 'Support prioritaire par email']
  },
  {
    name: 'Silver',
    minPoints: 1000,
    maxPoints: 4999,
    color: 'from-slate-400 to-slate-600',
    icon: <Trophy className="h-5 w-5" />,
    cashbackRate: 5,
    benefits: ['5% cashback en points FCFA', 'Surclassement gratuit (selon dispo)', 'Annulation flexible', 'Support WhatsApp dédié']
  },
  {
    name: 'Gold',
    minPoints: 5000,
    maxPoints: 14999,
    color: 'from-yellow-400 to-yellow-600',
    icon: <Crown className="h-5 w-5" />,
    cashbackRate: 8,
    benefits: ['8% cashback en points FCFA', 'Check-in prioritaire', 'Transfert aéroport offert', 'Accès lounge VIP', 'Conciergerie 24/7']
  },
  {
    name: 'Platinum',
    minPoints: 15000,
    maxPoints: Infinity,
    color: 'from-purple-500 to-purple-700',
    icon: <Sparkles className="h-5 w-5" />,
    cashbackRate: 12,
    benefits: ['12% cashback en points FCFA', 'Upgrade automatique', 'Nuit gratuite tous les 5 séjours', 'Service majordome', 'Événements exclusifs', 'Partenaires premium']
  }
];

interface Reward {
  id: string;
  name: string;
  points: number;
  category: string;
  icon: React.ReactNode;
  description: string;
}

const rewards: Reward[] = [
  { id: '1', name: 'Réduction 5,000 FCFA', points: 500, category: 'discount', icon: <Percent className="h-5 w-5" />, description: 'Sur votre prochaine réservation' },
  { id: '2', name: 'Réduction 15,000 FCFA', points: 1200, category: 'discount', icon: <Percent className="h-5 w-5" />, description: 'Sur tout type de réservation' },
  { id: '3', name: 'Transfert aéroport', points: 800, category: 'service', icon: <Plane className="h-5 w-5" />, description: 'Transfert gratuit A/R' },
  { id: '4', name: 'Location voiture 1 jour', points: 2000, category: 'service', icon: <Car className="h-5 w-5" />, description: 'Véhicule économique' },
  { id: '5', name: 'Nuit gratuite', points: 5000, category: 'stay', icon: <Home className="h-5 w-5" />, description: 'Dans un hébergement partenaire' },
  { id: '6', name: 'Dîner gastronomique', points: 1500, category: 'dining', icon: <Utensils className="h-5 w-5" />, description: 'Pour 2 personnes' },
];

interface Transaction {
  id: string;
  type: 'earned' | 'redeemed';
  points: number;
  description: string;
  date: string;
}

const recentTransactions: Transaction[] = [
  { id: '1', type: 'earned', points: 250, description: 'Réservation Villa Lomé', date: '2025-01-08' },
  { id: '2', type: 'earned', points: 120, description: 'Location voiture Accra', date: '2025-01-05' },
  { id: '3', type: 'redeemed', points: -500, description: 'Réduction utilisée', date: '2025-01-03' },
  { id: '4', type: 'earned', points: 80, description: 'Parrainage ami', date: '2024-12-28' },
];

export const LoyaltyProgram = () => {
  const [userPoints, setUserPoints] = useState(2450);
  const [selectedReward, setSelectedReward] = useState<string | null>(null);

  const currentTier = tiers.find(t => userPoints >= t.minPoints && userPoints <= t.maxPoints) || tiers[0];
  const nextTier = tiers.find(t => t.minPoints > userPoints);
  const progressToNext = nextTier 
    ? ((userPoints - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100
    : 100;

  const handleRedeem = (reward: Reward) => {
    if (userPoints >= reward.points) {
      setUserPoints(prev => prev - reward.points);
      setSelectedReward(reward.id);
      setTimeout(() => setSelectedReward(null), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Card */}
      <Card className={`bg-gradient-to-r ${currentTier.color} text-white overflow-hidden relative`}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <CardContent className="p-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {currentTier.icon}
                <Badge className="bg-white/20 text-white border-white/30">
                  Membre {currentTier.name}
                </Badge>
              </div>
              <h2 className="text-3xl font-bold mb-1">{userPoints.toLocaleString()} Points</h2>
              <p className="text-white/80">≈ {(userPoints * 10).toLocaleString()} FCFA en récompenses</p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="text-right">
                <p className="text-sm text-white/70">Cashback actuel</p>
                <p className="text-2xl font-bold">{currentTier.cashbackRate}%</p>
              </div>
              {nextTier && (
                <div className="text-right text-sm">
                  <p className="text-white/70">Prochain niveau: {nextTier.name}</p>
                  <p className="font-medium">{(nextTier.minPoints - userPoints).toLocaleString()} points restants</p>
                </div>
              )}
            </div>
          </div>

          {nextTier && (
            <div className="mt-4">
              <Progress value={progressToNext} className="h-2 bg-white/20" />
              <div className="flex justify-between mt-1 text-xs text-white/70">
                <span>{currentTier.name}</span>
                <span>{nextTier.name}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="rewards" className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="rewards" className="flex items-center gap-1">
            <Gift className="h-4 w-4" />
            <span className="hidden sm:inline">Récompenses</span>
          </TabsTrigger>
          <TabsTrigger value="tiers" className="flex items-center gap-1">
            <Crown className="h-4 w-4" />
            <span className="hidden sm:inline">Niveaux</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-1">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Historique</span>
          </TabsTrigger>
          <TabsTrigger value="refer" className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Parrainage</span>
          </TabsTrigger>
        </TabsList>

        {/* Rewards Tab */}
        <TabsContent value="rewards">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <Card 
                key={reward.id} 
                className={`hover:shadow-md transition-all ${
                  selectedReward === reward.id ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-900/20' : ''
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      {reward.icon}
                    </div>
                    <Badge variant="secondary">{reward.points} pts</Badge>
                  </div>
                  <h3 className="font-semibold mb-1">{reward.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{reward.description}</p>
                  <Button 
                    size="sm" 
                    className="w-full"
                    disabled={userPoints < reward.points}
                    onClick={() => handleRedeem(reward)}
                  >
                    {selectedReward === reward.id ? (
                      <>
                        <Check className="h-4 w-4 mr-1" />
                        Échangé !
                      </>
                    ) : userPoints >= reward.points ? (
                      'Échanger'
                    ) : (
                      `${reward.points - userPoints} pts manquants`
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tiers Tab */}
        <TabsContent value="tiers">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {tiers.map((tier, index) => (
              <Card 
                key={tier.name}
                className={`relative overflow-hidden ${
                  currentTier.name === tier.name ? 'ring-2 ring-primary' : ''
                }`}
              >
                <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${tier.color}`} />
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-full bg-gradient-to-r ${tier.color} text-white`}>
                      {tier.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{tier.name}</CardTitle>
                      <CardDescription>
                        {tier.minPoints.toLocaleString()}+ points
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1 mb-3">
                    <Wallet className="h-4 w-4 text-primary" />
                    <span className="font-bold text-primary">{tier.cashbackRate}% cashback</span>
                  </div>
                  <ul className="space-y-1.5">
                    {tier.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  {currentTier.name === tier.name && (
                    <Badge className="mt-3 w-full justify-center">Votre niveau actuel</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Historique des points</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${
                        tx.type === 'earned' 
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/30' 
                          : 'bg-orange-100 text-orange-600 dark:bg-orange-900/30'
                      }`}>
                        {tx.type === 'earned' ? <TrendingUp className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{tx.date}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${
                      tx.type === 'earned' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {tx.type === 'earned' ? '+' : ''}{tx.points}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Referral Tab */}
        <TabsContent value="refer">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6 text-center">
              <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Parrainez vos amis</h3>
              <p className="text-muted-foreground mb-4">
                Gagnez 500 points pour chaque ami qui fait sa première réservation
              </p>
              
              <div className="bg-background rounded-lg p-4 mb-4 flex items-center justify-between">
                <code className="text-lg font-mono font-bold text-primary">WEZON-FRIEND-2024</code>
                <Button size="sm" variant="outline">Copier</Button>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-xs text-muted-foreground">Amis parrainés</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">6,000</p>
                  <p className="text-xs text-muted-foreground">Points gagnés</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">60,000</p>
                  <p className="text-xs text-muted-foreground">FCFA en valeur</p>
                </div>
              </div>

              <Button className="mt-4 w-full">
                Partager mon code
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LoyaltyProgram;
