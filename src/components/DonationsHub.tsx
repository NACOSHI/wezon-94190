import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { 
  Heart, 
  Users, 
  Target, 
  Gift, 
  Plus, 
  Share2, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  MapPin,
  Calendar,
  Wallet,
  HeartHandshake,
  Building2,
  GraduationCap,
  Stethoscope,
  Home,
  Leaf
} from 'lucide-react';
import { useDonations, DonationCampaign, CreateCampaignData, CreateDonationData } from '@/hooks/useDonations';
import { useToast } from '@/hooks/use-toast';
import { LazyImage } from '@/components/optimization/LazyImage';

const CATEGORIES = [
  { id: 'all', label: 'All Campaigns', icon: Heart },
  { id: 'medical', label: 'Medical', icon: Stethoscope },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'housing', label: 'Housing', icon: Home },
  { id: 'community', label: 'Community', icon: Building2 },
  { id: 'environment', label: 'Environment', icon: Leaf },
  { id: 'general', label: 'General', icon: HeartHandshake },
];

const DONATION_AMOUNTS = [5000, 10000, 25000, 50000, 100000];

const CampaignCard = ({ 
  campaign, 
  onDonate 
}: { 
  campaign: DonationCampaign; 
  onDonate: (campaign: DonationCampaign) => void;
}) => {
  const { getCampaignProgress, formatAmount } = useDonations();
  const progress = getCampaignProgress(campaign);
  const daysLeft = campaign.end_date 
    ? Math.max(0, Math.ceil((new Date(campaign.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const getCategoryIcon = () => {
    const category = CATEGORIES.find(c => c.id === campaign.category);
    if (category) {
      const IconComponent = category.icon;
      return <IconComponent className="h-4 w-4" />;
    }
    return <Heart className="h-4 w-4" />;
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative h-48">
        <LazyImage
          src={campaign.cover_image || 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400'}
          alt={campaign.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant="secondary" className="bg-white/90 text-gray-800">
            {getCategoryIcon()}
            <span className="ml-1 capitalize">{campaign.category}</span>
          </Badge>
          {campaign.is_verified && (
            <Badge className="bg-green-500 text-white">
              <CheckCircle className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>
        {daysLeft !== null && daysLeft <= 7 && (
          <Badge className="absolute top-3 right-3 bg-orange-500 text-white">
            <Clock className="h-3 w-3 mr-1" />
            {daysLeft} days left
          </Badge>
        )}
      </div>
      
      <CardContent className="p-4 space-y-4">
        <div>
          <h3 className="font-semibold text-lg line-clamp-2">{campaign.title}</h3>
          <p className="text-muted-foreground text-sm line-clamp-2 mt-1">
            {campaign.description}
          </p>
        </div>

        {campaign.beneficiary_location && (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {campaign.beneficiary_location}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{formatAmount(campaign.current_amount)}</span>
            <span className="text-muted-foreground">of {formatAmount(campaign.target_amount)}</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {campaign.donor_count} donors
            </span>
            <span>{Math.round(progress)}% funded</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button 
            className="flex-1" 
            onClick={() => onDonate(campaign)}
          >
            <Heart className="h-4 w-4 mr-2" />
            Donate
          </Button>
          <Button variant="outline" size="icon">
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const CreateCampaignDialog = ({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) => {
  const { createCampaign } = useDonations();
  const [formData, setFormData] = useState<CreateCampaignData>({
    title: '',
    description: '',
    target_amount: 100000,
    category: 'general',
    beneficiary_name: '',
    beneficiary_location: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.title || formData.target_amount <= 0) return;
    
    setLoading(true);
    const result = await createCampaign(formData);
    setLoading(false);
    
    if (result) {
      onOpenChange(false);
      setFormData({
        title: '',
        description: '',
        target_amount: 100000,
        category: 'general',
        beneficiary_name: '',
        beneficiary_location: '',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-primary" />
            Create Fundraising Campaign
          </DialogTitle>
          <DialogDescription>
            Start a campaign to raise funds for a cause you care about.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Campaign Title *</Label>
            <Input
              id="title"
              placeholder="Help build a school in Lomé"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Tell people about your campaign..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="target">Target Amount (FCFA) *</Label>
              <Input
                id="target"
                type="number"
                min={1000}
                value={formData.target_amount}
                onChange={(e) => setFormData({ ...formData, target_amount: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <div className="flex items-center gap-2">
                        <cat.icon className="h-4 w-4" />
                        {cat.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="beneficiary">Beneficiary Name</Label>
            <Input
              id="beneficiary"
              placeholder="Who will receive the funds?"
              value={formData.beneficiary_name}
              onChange={(e) => setFormData({ ...formData, beneficiary_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="City, Country"
              value={formData.beneficiary_location}
              onChange={(e) => setFormData({ ...formData, beneficiary_location: e.target.value })}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || !formData.title}>
            {loading ? 'Creating...' : 'Create Campaign'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const DonateDialog = ({ 
  campaign, 
  open, 
  onOpenChange 
}: { 
  campaign: DonationCampaign | null;
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) => {
  const { makeDonation, formatAmount } = useDonations();
  const [amount, setAmount] = useState(10000);
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('mobile_money');
  const [loading, setLoading] = useState(false);

  const handleDonate = async () => {
    if (!campaign) return;
    
    const donationAmount = customAmount ? parseInt(customAmount) : amount;
    if (donationAmount <= 0) return;

    setLoading(true);
    const result = await makeDonation({
      campaign_id: campaign.id,
      amount: donationAmount,
      payment_method: paymentMethod,
      donor_name: isAnonymous ? undefined : donorName,
      donor_phone: donorPhone,
      message,
      is_anonymous: isAnonymous,
    });
    setLoading(false);

    if (result) {
      onOpenChange(false);
      setAmount(10000);
      setCustomAmount('');
      setMessage('');
      setDonorName('');
      setDonorPhone('');
    }
  };

  if (!campaign) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-primary" />
            Make a Donation
          </DialogTitle>
          <DialogDescription>
            Support "{campaign.title}"
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Select Amount (FCFA)</Label>
            <div className="grid grid-cols-3 gap-2">
              {DONATION_AMOUNTS.map((amt) => (
                <Button
                  key={amt}
                  variant={amount === amt && !customAmount ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setAmount(amt);
                    setCustomAmount('');
                  }}
                >
                  {formatAmount(amt)}
                </Button>
              ))}
            </div>
            <Input
              placeholder="Or enter custom amount"
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="mt-2"
            />
          </div>

          <div className="space-y-2">
            <Label>Payment Method</Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mobile_money">📱 Mobile Money (T-Money, Flooz)</SelectItem>
                <SelectItem value="card">💳 Card (Stripe)</SelectItem>
                <SelectItem value="bank_transfer">🏦 Bank Transfer</SelectItem>
                <SelectItem value="crypto">₿ Cryptocurrency</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="anonymous">Donate anonymously</Label>
            <Switch
              id="anonymous"
              checked={isAnonymous}
              onCheckedChange={setIsAnonymous}
            />
          </div>

          {!isAnonymous && (
            <div className="space-y-2">
              <Label htmlFor="donorName">Your Name</Label>
              <Input
                id="donorName"
                placeholder="Your name (optional)"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              placeholder="+228 XX XX XX XX"
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Leave a message (optional)</Label>
            <Textarea
              id="message"
              placeholder="Words of encouragement..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleDonate} disabled={loading}>
            {loading ? 'Processing...' : `Donate ${formatAmount(customAmount ? parseInt(customAmount) : amount)}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export const DonationsHub = () => {
  const { campaigns, myCampaigns, myDonations, loading, fetchCampaigns, formatAmount, getCampaignProgress } = useDonations();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [donateDialogOpen, setDonateDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<DonationCampaign | null>(null);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    fetchCampaigns(category);
  };

  const handleDonate = (campaign: DonationCampaign) => {
    setSelectedCampaign(campaign);
    setDonateDialogOpen(true);
  };

  const totalDonated = useMemo(() => {
    return myDonations.reduce((sum, d) => sum + d.amount, 0);
  }, [myDonations]);

  const totalRaised = useMemo(() => {
    return myCampaigns.reduce((sum, c) => sum + c.current_amount, 0);
  }, [myCampaigns]);

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-primary/20">
              <HeartHandshake className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Campaigns</p>
              <p className="text-2xl font-bold">{campaigns.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">You've Raised</p>
              <p className="text-2xl font-bold">{formatAmount(totalRaised)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100">
              <Wallet className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">You've Donated</p>
              <p className="text-2xl font-bold">{formatAmount(totalDonated)}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 rounded-full bg-purple-100">
              <Gift className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Your Donations</p>
              <p className="text-2xl font-bold">{myDonations.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Campaign Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Donations & Fundraising</h2>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Start Campaign
        </Button>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategory === cat.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleCategoryChange(cat.id)}
            className="whitespace-nowrap"
          >
            <cat.icon className="h-4 w-4 mr-2" />
            {cat.label}
          </Button>
        ))}
      </div>

      {/* Campaigns Grid */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Campaigns</TabsTrigger>
          <TabsTrigger value="my-campaigns">My Campaigns</TabsTrigger>
          <TabsTrigger value="my-donations">My Donations</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="h-[400px] animate-pulse bg-muted" />
              ))}
            </div>
          ) : campaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {campaigns.map((campaign) => (
                <CampaignCard 
                  key={campaign.id} 
                  campaign={campaign} 
                  onDonate={handleDonate}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <HeartHandshake className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No campaigns yet</h3>
              <p className="text-muted-foreground mb-4">Be the first to start a fundraising campaign!</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Start Campaign
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="my-campaigns">
          {myCampaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myCampaigns.map((campaign) => (
                <CampaignCard 
                  key={campaign.id} 
                  campaign={campaign} 
                  onDonate={handleDonate}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Target className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No campaigns created</h3>
              <p className="text-muted-foreground mb-4">Start your first fundraising campaign today!</p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="my-donations">
          {myDonations.length > 0 ? (
            <div className="space-y-4">
              {myDonations.map((donation) => (
                <Card key={donation.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-full bg-primary/10">
                        <Heart className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{formatAmount(donation.amount)}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(donation.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant={donation.payment_status === 'completed' ? 'default' : 'secondary'}>
                      {donation.payment_status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Gift className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No donations yet</h3>
              <p className="text-muted-foreground">Support a campaign and make a difference!</p>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <CreateCampaignDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
      />
      <DonateDialog 
        campaign={selectedCampaign}
        open={donateDialogOpen} 
        onOpenChange={setDonateDialogOpen}
      />
    </div>
  );
};

export default DonationsHub;
