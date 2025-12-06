import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendlyIntegration } from '@/components/CalendlyIntegration';
import { VIPBookingSystem } from '@/components/VIPBookingSystem';
import CompactHeader from '@/components/CompactHeader';
import {
  Crown,
  Plane,
  Car,
  UtensilsCrossed,
  Ship,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface VIPBooking {
  id: string;
  service_type: string;
  booking_date: string;
  duration_days: number;
  guests: number;
  total_price: number;
  status: string;
  special_requests: string | null;
  created_at: string;
}

const serviceIcons: Record<string, any> = {
  'private-jet': Plane,
  'helicopter': Plane,
  'luxury-chauffeur': Car,
  'private-chef': UtensilsCrossed,
  'yacht-cruise': Ship,
  'exclusive-experience': Sparkles,
};

const serviceLabels: Record<string, string> = {
  'private-jet': 'Private Jet Charter',
  'helicopter': 'Helicopter Transfer',
  'luxury-chauffeur': 'Luxury Chauffeur',
  'private-chef': 'Private Chef',
  'yacht-cruise': 'Yacht Cruise',
  'exclusive-experience': 'Exclusive Experience',
};

const statusConfig: Record<string, { color: string; icon: any }> = {
  pending: { color: 'bg-amber-500/20 text-amber-400 border-amber-500/30', icon: Clock },
  confirmed: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', icon: CheckCircle2 },
  completed: { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', icon: CheckCircle2 },
  cancelled: { color: 'bg-red-500/20 text-red-400 border-red-500/30', icon: XCircle },
};

export default function VIPDashboard() {
  const [bookings, setBookings] = useState<VIPBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch VIP bookings from payment_transactions with VIP metadata
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('*')
        .eq('user_id', user.id)
        .not('metadata', 'is', null)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter and transform VIP bookings
      const vipBookings = (data || [])
        .filter(tx => tx.metadata && (tx.metadata as any).service_type)
        .map(tx => ({
          id: tx.id,
          service_type: (tx.metadata as any).service_type || 'exclusive-experience',
          booking_date: (tx.metadata as any).booking_date || tx.created_at,
          duration_days: (tx.metadata as any).duration_days || 1,
          guests: (tx.metadata as any).guests || 1,
          total_price: tx.amount,
          status: tx.payment_status === 'completed' ? 'confirmed' : tx.payment_status,
          special_requests: (tx.metadata as any).special_requests || null,
          created_at: tx.created_at,
        }));

      setBookings(vipBookings);
    } catch (error) {
      console.error('Error fetching VIP bookings:', error);
      toast({
        title: 'Error',
        description: 'Failed to load VIP bookings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-amber-950/10">
      <CompactHeader />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <Crown className="h-8 w-8 text-amber-400" />
                <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                  VIP Dashboard
                </h1>
              </div>
              <p className="text-muted-foreground mt-1">
                Manage your exclusive services and consultations
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchBookings}
            disabled={loading}
            className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 border-amber-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Bookings</p>
                  <p className="text-2xl font-bold text-amber-400">{bookings.length}</p>
                </div>
                <Crown className="h-8 w-8 text-amber-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border-emerald-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {bookings.filter(b => b.status === 'confirmed').length}
                  </p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-emerald-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold text-blue-400">
                    {bookings.filter(b => b.status === 'pending').length}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-blue-400/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-lg font-bold text-purple-400">
                    {formatPrice(bookings.reduce((sum, b) => sum + b.total_price, 0))}
                  </p>
                </div>
                <Sparkles className="h-8 w-8 text-purple-400/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50 border border-border">
            <TabsTrigger value="bookings" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              <Crown className="h-4 w-4 mr-2" />
              My Bookings
            </TabsTrigger>
            <TabsTrigger value="new-booking" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              <Sparkles className="h-4 w-4 mr-2" />
              New Booking
            </TabsTrigger>
            <TabsTrigger value="consultation" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Consultation
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-amber-400" />
              </div>
            ) : bookings.length === 0 ? (
              <Card className="border-dashed border-2 border-amber-500/20">
                <CardContent className="py-12 text-center">
                  <Crown className="h-12 w-12 mx-auto text-amber-400/50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No VIP Bookings Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start your luxury experience with our exclusive services
                  </p>
                  <Button
                    onClick={() => setActiveTab('new-booking')}
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 text-black hover:from-amber-600 hover:to-yellow-600"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Book VIP Service
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {bookings.map((booking) => {
                  const ServiceIcon = serviceIcons[booking.service_type] || Sparkles;
                  return (
                    <Card key={booking.id} className="border-amber-500/20 hover:border-amber-500/40 transition-colors">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/10">
                              <ServiceIcon className="h-6 w-6 text-amber-400" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">
                                {serviceLabels[booking.service_type] || booking.service_type}
                              </h3>
                              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  {format(new Date(booking.booking_date), 'MMM dd, yyyy')}
                                </span>
                                <span>{booking.duration_days} day(s)</span>
                                <span>{booking.guests} guest(s)</span>
                              </div>
                              {booking.special_requests && (
                                <p className="text-sm text-muted-foreground mt-2 italic">
                                  "{booking.special_requests}"
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            {getStatusBadge(booking.status)}
                            <p className="text-lg font-bold text-amber-400 mt-2">
                              {formatPrice(booking.total_price)}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Booked {format(new Date(booking.created_at), 'MMM dd, yyyy')}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* New Booking Tab */}
          <TabsContent value="new-booking">
            <VIPBookingSystem />
          </TabsContent>

          {/* Consultation Tab */}
          <TabsContent value="consultation">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-amber-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Crown className="h-5 w-5 text-amber-400" />
                    VIP Concierge Consultation
                  </CardTitle>
                  <CardDescription>
                    Schedule a personalized travel planning session with our VIP concierge team.
                    Get expert advice on exclusive experiences, custom itineraries, and luxury services.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Sparkles className="h-5 w-5 text-amber-400 mt-0.5" />
                      <div>
                        <p className="font-medium">Personalized Itineraries</p>
                        <p className="text-sm text-muted-foreground">
                          Custom travel plans tailored to your preferences
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Plane className="h-5 w-5 text-amber-400 mt-0.5" />
                      <div>
                        <p className="font-medium">Private Transport Coordination</p>
                        <p className="text-sm text-muted-foreground">
                          Jets, helicopters, and luxury vehicles
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Ship className="h-5 w-5 text-amber-400 mt-0.5" />
                      <div>
                        <p className="font-medium">Exclusive Access</p>
                        <p className="text-sm text-muted-foreground">
                          VIP events, private venues, and unique experiences
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <CalendlyIntegration 
                calendlyUrl="https://calendly.com/wezon-co/vip-consultation"
                title="Book Your VIP Consultation"
                description="Select a time for your personalized travel planning session"
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
