
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gift, 
  Users, 
  Star, 
  Trophy, 
  Share2, 
  Coins, 
  Crown, 
  Award,
  Percent,
  MapPin,
  Clock,
  CheckCircle,
  Copy,
  ExternalLink,
  Calendar
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { toast } from 'sonner';

interface LoyaltyTier {
  id: string;
  name: string;
  minPoints: number;
  maxPoints: number;
  benefits: string[];
  color: string;
  icon: React.ComponentType<any>;
  discount: number;
}

interface UserLoyalty {
  userId: string;
  currentPoints: number;
  totalEarned: number;
  currentTier: string;
  referralCode: string;
  referralCount: number;
  lifetimeSpent: number;
  memberSince: string;
}

interface Reward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  type: 'discount' | 'freebie' | 'upgrade' | 'experience';
  value: string;
  validUntil: string;
  available: boolean;
  category: 'accommodation' | 'restaurant' | 'transport' | 'general';
}

interface PointTransaction {
  id: string;
  type: 'earned' | 'redeemed' | 'expired' | 'bonus';
  points: number;
  description: string;
  date: string;
  bookingId?: string;
  referralId?: string;
}

const loyaltyTiers: LoyaltyTier[] = [
  {
    id: 'bronze',
    name: 'Bronze Explorer',
    minPoints: 0,
    maxPoints: 999,
    benefits: ['5% discount on accommodations', 'Welcome bonus points', 'Standard support'],
    color: 'bg-amber-600',
    icon: Star,
    discount: 5
  },
  {
    id: 'silver',
    name: 'Silver Traveler',
    minPoints: 1000,
    maxPoints: 2999,
    benefits: ['10% discount on accommodations', 'Priority booking support', 'Free cancellation on select bookings', 'Birthday bonus points'],
    color: 'bg-gray-400',
    icon: Gift,
    discount: 10
  },
  {
    id: 'gold',
    name: 'Gold Adventurer',
    minPoints: 3000,
    maxPoints: 7999,
    benefits: ['15% discount on accommodations', 'Exclusive deals access', 'Free room upgrades when available', 'Double points on weekends', 'Priority customer support'],
    color: 'bg-yellow-500',
    icon: Crown,
    discount: 15
  },
  {
    id: 'platinum',
    name: 'Platinum VIP',
    minPoints: 8000,
    maxPoints: Infinity,
    benefits: ['20% discount on accommodations', 'VIP concierge service', 'Guaranteed room upgrades', 'Triple points on all bookings', 'Exclusive events access', 'Personal travel advisor'],
    color: 'bg-purple-600',
    icon: Trophy,
    discount: 20
  }
];

interface LoyaltyProgramProps {
  userId?: string;
  userLevel?: string;
  totalPoints?: number;
}

const LoyaltyProgram: React.FC<LoyaltyProgramProps> = ({ 
  userId = 'user_123', 
  userLevel = 'bronze', 
  totalPoints = 1250 
}) => {
  const [userLoyalty, setUserLoyalty] = useState<UserLoyalty | null>(null);
  const [availableRewards, setAvailableRewards] = useState<Reward[]>([]);
  const [pointHistory, setPointHistory] = useState<PointTransaction[]>([]);
  const [referralCode, setReferralCode] = useState('WEZON-USER123');
  const [friendEmail, setFriendEmail] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const { toast: toastHook } = useToast();

  useEffect(() => {
    loadUserLoyalty();
    loadAvailableRewards();
    loadPointHistory();
  }, [userId]);

  const loadUserLoyalty = async () => {
    // Simulate API call
    const mockUserLoyalty: UserLoyalty = {
      userId,
      currentPoints: totalPoints,
      totalEarned: totalPoints + 1640,
      currentTier: userLevel,
      referralCode: `WEZON${userId.slice(0, 6).toUpperCase()}`,
      referralCount: 12,
      lifetimeSpent: 1250000, // in FCFA
      memberSince: '2023-06-15'
    };

    setUserLoyalty(mockUserLoyalty);
    setReferralCode(mockUserLoyalty.referralCode);
  };

  const loadAvailableRewards = async () => {
    const mockRewards: Reward[] = [
      {
        id: 'reward_001',
        title: '25% Off Next Booking',
        description: 'Get 25% discount on your next accommodation booking',
        pointsCost: 500,
        type: 'discount',
        value: '25%',
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        available: true,
        category: 'accommodation'
      },
      {
        id: 'reward_002',
        title: 'Free Airport Transfer',
        description: 'Complimentary airport transfer for bookings above 3 nights',
        pointsCost: 800,
        type: 'freebie',
        value: 'Free Transfer',
        validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        available: true,
        category: 'transport'
      },
      {
        id: 'reward_003',
        title: 'Restaurant Dining Credit',
        description: '50,000 FCFA dining credit at partner restaurants',
        pointsCost: 1200,
        type: 'freebie',
        value: '50,000 FCFA',
        validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
        available: true,
        category: 'restaurant'
      },
      {
        id: 'reward_004',
        title: 'Suite Upgrade',
        description: 'Free upgrade to suite on next booking (subject to availability)',
        pointsCost: 1500,
        type: 'upgrade',
        value: 'Suite Upgrade',
        validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        available: totalPoints >= 1500,
        category: 'accommodation'
      },
      {
        id: 'reward_005',
        title: 'Cultural Experience Tour',
        description: 'Free guided cultural tour in Lomé or Cotonou',
        pointsCost: 2000,
        type: 'experience',
        value: 'Free Tour',
        validUntil: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString(),
        available: totalPoints >= 2000,
        category: 'general'
      }
    ];

    setAvailableRewards(mockRewards);
  };

  const loadPointHistory = async () => {
    const mockHistory: PointTransaction[] = [
      {
        id: 'txn_001',
        type: 'earned',
        points: 250,
        description: 'Booking completion - Villa Cotonou',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        bookingId: 'booking_001'
      },
      {
        id: 'txn_002',
        type: 'bonus',
        points: 100,
        description: 'Weekend booking bonus',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        bookingId: 'booking_001'
      },
      {
        id: 'txn_003',
        type: 'earned',
        points: 50,
        description: 'Restaurant review bonus',
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'txn_004',
        type: 'redeemed',
        points: -500,
        description: 'Redeemed: 25% Off Discount',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'txn_005',
        type: 'earned',
        points: 200,
        description: 'Referral bonus - Friend joined',
        date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        referralId: 'ref_001'
      }
    ];

    setPointHistory(mockHistory);
  };

  const getCurrentTier = (): LoyaltyTier => {
    if (!userLoyalty) return loyaltyTiers[0];
    return loyaltyTiers.find(tier => tier.id === userLoyalty.currentTier) || loyaltyTiers[0];
  };

  const getNextTier = (): LoyaltyTier | null => {
    const currentTier = getCurrentTier();
    const currentIndex = loyaltyTiers.findIndex(tier => tier.id === currentTier.id);
    return currentIndex < loyaltyTiers.length - 1 ? loyaltyTiers[currentIndex + 1] : null;
  };

  const getProgressToNextTier = (): number => {
    if (!userLoyalty) return 0;
    const nextTier = getNextTier();
    if (!nextTier) return 100;
    
    const currentTier = getCurrentTier();
    const progress = ((userLoyalty.currentPoints - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100;
    return Math.min(progress, 100);
  };

  const redeemReward = async (rewardId: string) => {
    const reward = availableRewards.find(r => r.id === rewardId);
    if (!reward || !userLoyalty) return;

    if (userLoyalty.currentPoints < reward.pointsCost) {
      toast.error('Insufficient points to redeem this reward');
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update user points
    setUserLoyalty(prev => prev ? {
      ...prev,
      currentPoints: prev.currentPoints - reward.pointsCost
    } : null);

    // Add transaction record
    const newTransaction: PointTransaction = {
      id: `txn_${Date.now()}`,
      type: 'redeemed',
      points: -reward.pointsCost,
      description: `Redeemed: ${reward.title}`,
      date: new Date().toISOString()
    };

    setPointHistory(prev => [newTransaction, ...prev]);

    toast.success(`Successfully redeemed ${reward.title}! Check your email for details.`);
  };

  const copyReferralCode = () => {
    if (userLoyalty) {
      navigator.clipboard.writeText(userLoyalty.referralCode);
      toast.success('Referral code copied to clipboard!');
    }
  };

  const shareReferralCode = () => {
    if (userLoyalty && navigator.share) {
      navigator.share({
        title: 'Join WEZON with my referral code',
        text: `Use my referral code ${userLoyalty.referralCode} to get bonus points when you join WEZON!`,
        url: `https://wezon.co/signup?ref=${userLoyalty.referralCode}`
      });
    } else {
      copyReferralCode();
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earned': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'redeemed': return <Gift className="h-4 w-4 text-blue-600" />;
      case 'bonus': return <Star className="h-4 w-4 text-yellow-600" />;
      case 'expired': return <Clock className="h-4 w-4 text-gray-600" />;
      default: return <Coins className="h-4 w-4" />;
    }
  };

  const getRewardTypeIcon = (type: string) => {
    switch (type) {
      case 'discount': return <Percent className="h-5 w-5" />;
      case 'freebie': return <Gift className="h-5 w-5" />;
      case 'upgrade': return <Crown className="h-5 w-5" />;
      case 'experience': return <MapPin className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
  };

  const handleReferFriend = () => {
    if (!friendEmail) {
      toast.error('Please enter your friend\'s email');
      return;
    }

    toast.success(`Invitation sent to ${friendEmail}! You'll earn 500 points when they complete their first booking.`);
    setFriendEmail('');
  };

  if (!userLoyalty) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const currentTier = getCurrentTier();
  const nextTier = getNextTier();
  const progressToNext = getProgressToNextTier();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header with Tier Status */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${currentTier.color}`}>
                <currentTier.icon className="h-8 w-8" />
              </div>
              <div>
                <CardTitle className="text-2xl">{currentTier.name}</CardTitle>
                <p className="opacity-90">Member since {new Date(userLoyalty.memberSince).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{userLoyalty.currentPoints.toLocaleString()}</div>
              <div className="opacity-90">Available Points</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {nextTier && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span>Progress to {nextTier.name}</span>
                <span>{nextTier.minPoints - userLoyalty.currentPoints} points needed</span>
              </div>
              <Progress value={progressToNext} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <Coins className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">{userLoyalty.totalEarned.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Total Earned</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">{userLoyalty.referralCount}</div>
                <div className="text-sm text-muted-foreground">Friends Referred</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Percent className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">{currentTier.discount}%</div>
                <div className="text-sm text-muted-foreground">Current Discount</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold">{userLoyalty.lifetimeSpent.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Lifetime Spent (FCFA)</div>
              </CardContent>
            </Card>
          </div>

          {/* Current Tier Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <currentTier.icon className="h-5 w-5" />
                Your {currentTier.name} Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {currentTier.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* All Tiers Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Loyalty Tiers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {loyaltyTiers.map((tier) => (
                  <div
                    key={tier.id}
                    className={`p-4 rounded-lg border-2 ${
                      tier.id === currentTier.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className={`inline-flex p-2 rounded-full ${tier.color} text-white mb-3`}>
                      <tier.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold mb-1">{tier.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {tier.minPoints === 0 ? '0' : tier.minPoints.toLocaleString()}
                      {tier.maxPoints === Infinity ? '+' : ` - ${tier.maxPoints.toLocaleString()}`} points
                    </p>
                    <div className="text-lg font-bold text-green-600 mb-2">
                      {tier.discount}% discount
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rewards Tab */}
        <TabsContent value="rewards" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableRewards.map((reward) => (
              <Card key={reward.id} className={!reward.available ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-100">
                        {getRewardTypeIcon(reward.type)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{reward.title}</CardTitle>
                        <Badge variant="secondary" className="mt-1">
                          {reward.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">
                        {reward.pointsCost.toLocaleString()} pts
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Value: {reward.value}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{reward.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      Valid until {new Date(reward.validUntil).toLocaleDateString()}
                    </div>
                    <Button
                      onClick={() => redeemReward(reward.id)}
                      disabled={!reward.available || userLoyalty.currentPoints < reward.pointsCost}
                      size="sm"
                    >
                      {userLoyalty.currentPoints < reward.pointsCost ? 'Insufficient Points' : 'Redeem'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Referrals Tab */}
        <TabsContent value="referrals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Refer Friends & Earn Points
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">How it works:</h3>
                <ul className="space-y-1 text-sm">
                  <li>• Share your referral code with friends</li>
                  <li>• They get 500 bonus points when they sign up</li>
                  <li>• You get 200 points when they complete their first booking</li>
                  <li>• Both get an additional 100 points after their first review</li>
                </ul>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Referral Code</label>
                  <div className="flex gap-2">
                    <Input
                      value={userLoyalty.referralCode}
                      readOnly
                      className="font-mono text-lg"
                    />
                    <Button onClick={copyReferralCode} variant="outline">
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button onClick={shareReferralCode}>
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{userLoyalty.referralCount}</div>
                      <div className="text-sm text-muted-foreground">Friends Referred</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Coins className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{userLoyalty.referralCount * 200}</div>
                      <div className="text-sm text-muted-foreground">Points from Referrals</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Gift className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{Math.floor(userLoyalty.referralCount / 5)}</div>
                      <div className="text-sm text-muted-foreground">Bonus Rewards Unlocked</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Invite a friend by email:</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="friend@example.com"
                      value={friendEmail}
                      onChange={(e) => setFriendEmail(e.target.value)}
                    />
                    <Button onClick={handleReferFriend}>
                      Invite
                    </Button>
                  </div>
                </div>

                <Button className="w-full" size="lg">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Share on Social Media
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Points History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pointHistory.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction.type)}
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(transaction.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className={`font-bold ${
                      transaction.points > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.points > 0 ? '+' : ''}{transaction.points.toLocaleString()} pts
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LoyaltyProgram;
