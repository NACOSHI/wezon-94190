import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Users,
  MapPin,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Home,
  BarChart3,
  Loader2
} from 'lucide-react';
import { useHostAnalytics, PropertyAnalytics } from '@/hooks/useHostAnalytics';
import { supabase } from '@/integrations/supabase/client';
import { CleaningScheduleManager } from './CleaningScheduleManager';
import { RevenueAnalytics } from './RevenueAnalytics';
import { VerificationStatusBadge } from '@/components/VerificationStatusBadge';
import { useVerificationStatusMap } from '@/hooks/useVerificationStatus';

export const MultiPropertyDashboard: React.FC = () => {
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id || null);
    });
  }, []);

  const { properties, cleaningSchedules, revenueHistory, totals, loading } = useHostAnalytics(userId);
  const verificationMap = useVerificationStatusMap(properties.map(p => p.property_id));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getOccupancyColor = (rate: number) => {
    if (rate >= 70) return 'text-green-500';
    if (rate >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Host Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your {totals.totalProperties} properties and track performance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <Home className="h-4 w-4 mr-2" />
            Add Property
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totals.totalRevenue)}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="flex items-center mt-2 text-sm text-green-500">
              <ArrowUpRight className="h-4 w-4 mr-1" />
              <span>+12% vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold text-foreground">{totals.totalBookings}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Properties</p>
                <p className="text-2xl font-bold text-foreground">{totals.totalProperties}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Occupancy</p>
                <p className={`text-2xl font-bold ${getOccupancyColor(totals.avgOccupancy)}`}>
                  {totals.avgOccupancy.toFixed(1)}%
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-500/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Cleanings</p>
                <p className="text-2xl font-bold text-foreground">{totals.pendingCleanings}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="properties" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="properties">
            <Building2 className="h-4 w-4 mr-2" />
            Properties
          </TabsTrigger>
          <TabsTrigger value="cleaning">
            <Sparkles className="h-4 w-4 mr-2" />
            Cleaning
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Properties Tab */}
        <TabsContent value="properties" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {properties.map((property) => (
              <PropertyCard 
                key={property.property_id} 
                property={property}
                onSelect={() => setSelectedProperty(property.property_id)}
                isSelected={selectedProperty === property.property_id}
                formatCurrency={formatCurrency}
                verificationMap={verificationMap}
              />
            ))}
            
            {properties.length === 0 && (
              <Card className="col-span-full">
                <CardContent className="p-8 text-center">
                  <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Properties Yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Add your first property to start tracking performance
                  </p>
                  <Button>
                    <Home className="h-4 w-4 mr-2" />
                    Add Property
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Cleaning Tab */}
        <TabsContent value="cleaning">
          <CleaningScheduleManager 
            schedules={cleaningSchedules} 
            hostId={userId}
          />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <RevenueAnalytics 
            properties={properties}
            revenueHistory={revenueHistory}
            formatCurrency={formatCurrency}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

interface PropertyCardProps {
  property: PropertyAnalytics;
  onSelect: () => void;
  isSelected: boolean;
  formatCurrency: (amount: number) => string;
  verificationMap: ReturnType<typeof useVerificationStatusMap>;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  onSelect, 
  isSelected,
  formatCurrency,
  verificationMap,
}) => {
  const verification = verificationMap[property.property_id];
  const occupancyRate = property.total_bookings > 0 
    ? (property.active_bookings / Math.max(property.total_bookings, 1)) * 100 
    : 0;

  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-lg ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg line-clamp-1">{property.title}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <MapPin className="h-3 w-3 mr-1" />
              {property.location}
            </CardDescription>
          </div>
          <Badge variant={property.active_bookings > 0 ? 'default' : 'secondary'}>
            {property.active_bookings > 0 ? 'Active' : 'Available'}
          </Badge>
        </div>
        <div className="mt-2">
          <VerificationStatusBadge
            status={verification?.status ?? 'none'}
            rejectionReason={verification?.rejection_reason}
            verifiedAt={verification?.verified_at}
            size="sm"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Revenue</p>
            <p className="text-lg font-semibold text-foreground">
              {formatCurrency(property.total_revenue)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Bookings</p>
            <p className="text-lg font-semibold text-foreground">
              {property.total_bookings}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Avg Stay</p>
            <p className="text-lg font-semibold text-foreground">
              {property.avg_stay_length.toFixed(1)} nights
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Price/Night</p>
            <p className="text-lg font-semibold text-foreground">
              {formatCurrency(property.price_per_night)}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Performance</span>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">4.8</span>
            </div>
          </div>
          <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${Math.min(occupancyRate, 100)}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MultiPropertyDashboard;
