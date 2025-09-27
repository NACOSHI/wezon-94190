import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Car,
  Brush,
  Star,
  CheckCircle,
  Clock,
  Shield,
  Users,
  MapPin,
  Calendar,
  DollarSign,
  Award,
  Sparkles,
  TrendingUp,
  Globe,
  Phone,
  MessageSquare,
  Camera,
  FileText
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';

interface ServiceStats {
  totalBookings: number;
  activeServices: number;
  customerSatisfaction: number;
  averageRating: number;
}

interface RecentActivity {
  id: string;
  type: 'car-rental' | 'cleaning';
  action: string;
  timestamp: Date;
  status: 'completed' | 'pending' | 'in-progress';
  details: string;
}

const WezonServicesOverview = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();

  const [serviceStats] = useState<ServiceStats>({
    totalBookings: 1247,
    activeServices: 89,
    customerSatisfaction: 96.8,
    averageRating: 4.7
  });

  const [recentActivities] = useState<RecentActivity[]>([
    {
      id: 'act_001',
      type: 'car-rental',
      action: 'Vehicle booked',
      timestamp: new Date(Date.now() - 1800000), // 30 min ago
      status: 'completed',
      details: 'Toyota Corolla reserved for 3 days in Lomé'
    },
    {
      id: 'act_002',
      type: 'cleaning',
      action: 'Automatic cleaning triggered',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      status: 'in-progress',
      details: 'Professional cleaning scheduled for Villa Luxueuse after checkout'
    },
    {
      id: 'act_003',
      type: 'car-rental',
      action: 'Vehicle returned',
      timestamp: new Date(Date.now() - 7200000), // 2 hours ago
      status: 'completed',
      details: 'Mercedes C-Class returned in perfect condition, 5-star rating'
    },
    {
      id: 'act_004',
      type: 'cleaning',
      action: 'Cleaning completed',
      timestamp: new Date(Date.now() - 10800000), // 3 hours ago
      status: 'completed',
      details: 'Professional cleaning completed, photos uploaded, rated 4.9/5'
    }
  ]);

  const carRentalFeatures = [
    {
      icon: <Car className="h-5 w-5" />,
      title: 'Fleet Diversity',
      description: 'Economy to luxury vehicles across West Africa',
      stats: '200+ vehicles'
    },
    {
      icon: <Shield className="h-5 w-5" />,
      title: 'Comprehensive Insurance',
      description: 'Full coverage included with every rental',
      stats: '100% covered'
    },
    {
      icon: <Globe className="h-5 w-5" />,
      title: 'Multi-Country Service',
      description: 'Available in Togo, Ghana, Nigeria, Côte d\'Ivoire',
      stats: '4 countries'
    },
    {
      icon: <CheckCircle className="h-5 w-5" />,
      title: 'Verified Owners',
      description: 'All vehicle owners thoroughly verified',
      stats: '98.7% verified'
    }
  ];

  const cleaningFeatures = [
    {
      icon: <Brush className="h-5 w-5" />,
      title: 'Automatic Trigger',
      description: 'Mandatory professional cleaning in big cities',
      stats: '100% compliance'
    },
    {
      icon: <Users className="h-5 w-5" />,
      title: 'Certified Professionals',
      description: 'Trained and vetted cleaning teams',
      stats: '150+ cleaners'
    },
    {
      icon: <Camera className="h-5 w-5" />,
      title: 'Photo Documentation',
      description: 'Before/after photos for quality assurance',
      stats: '100% documented'
    },
    {
      icon: <Star className="h-5 w-5" />,
      title: 'Multi-Party Rating',
      description: 'Guests, hosts, and cleaners all rate the service',
      stats: '4.8/5 average'
    }
  ];

  const getActivityIcon = (type: string) => {
    return type === 'car-rental' ? <Car className="h-4 w-4" /> : <Brush className="h-4 w-4" />;
  };

  const getActivityColor = (type: string) => {
    return type === 'car-rental' ? 'text-blue-600' : 'text-green-600';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500 text-white text-xs">Completed</Badge>;
      case 'in-progress':
        return <Badge className="bg-orange-500 text-white text-xs">In Progress</Badge>;
      case 'pending':
        return <Badge className="bg-gray-500 text-white text-xs">Pending</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">🚗🧽 WEZON Services Hub</h1>
            <p className="text-blue-100">Complete car rental and cleaning services across West Africa</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{serviceStats.totalBookings.toLocaleString()}</div>
            <div className="text-sm text-blue-100">Total Services Delivered</div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{serviceStats.totalBookings.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Total Bookings</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-600">{serviceStats.activeServices}</div>
          <div className="text-sm text-gray-600">Active Services</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Users className="h-6 w-6 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-600">{serviceStats.customerSatisfaction}%</div>
          <div className="text-sm text-gray-600">Satisfaction Rate</div>
        </Card>
        
        <Card className="text-center p-4">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Star className="h-6 w-6 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{serviceStats.averageRating}/5</div>
          <div className="text-sm text-gray-600">Average Rating</div>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="car-rental">🚗 Car Rental</TabsTrigger>
          <TabsTrigger value="cleaning">🧽 Cleaning</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Car Rental Service Card */}
            <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Car className="h-6 w-6 text-blue-600" />
                    Car Rental Services
                  </div>
                  <Badge className="bg-blue-500 text-white">
                    <Sparkles className="h-3 w-3 mr-1" />
                    NEW
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-blue-700">
                  Comprehensive vehicle rental services across West Africa with verified owners and full insurance coverage.
                </p>
                
                <div className="grid grid-cols-2 gap-3">
                  {carRentalFeatures.map((feature, index) => (
                    <div key={index} className="bg-white p-3 rounded-lg border">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="text-blue-600">{feature.icon}</div>
                        <div className="font-medium text-sm">{feature.title}</div>
                      </div>
                      <div className="text-xs text-gray-600 mb-1">{feature.description}</div>
                      <div className="text-xs font-bold text-blue-600">{feature.stats}</div>
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => navigate('/car-rental')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Car className="h-4 w-4 mr-2" />
                  Explore Car Rentals
                </Button>
              </CardContent>
            </Card>

            {/* Cleaning Service Card */}
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brush className="h-6 w-6 text-green-600" />
                    Cleaning Services
                  </div>
                  <Badge className="bg-green-500 text-white">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    ACTIVE
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-green-700">
                  Automatic professional cleaning services mandatory for big city properties with certified cleaning teams.
                </p>
                
                <div className="grid grid-cols-2 gap-3">
                  {cleaningFeatures.map((feature, index) => (
                    <div key={index} className="bg-white p-3 rounded-lg border">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="text-green-600">{feature.icon}</div>
                        <div className="font-medium text-sm">{feature.title}</div>
                      </div>
                      <div className="text-xs text-gray-600 mb-1">{feature.description}</div>
                      <div className="text-xs font-bold text-green-600">{feature.stats}</div>
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => navigate('/cleaning-services')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Brush className="h-4 w-4 mr-2" />
                  Manage Cleaning Services
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Car Rental Tab */}
        <TabsContent value="car-rental" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="h-6 w-6 text-blue-600" />
                Car Rental Service Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🚗</div>
                  <h3 className="font-semibold mb-2">Vehicle Fleet</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Economy, compact, luxury, SUV, electric vehicles available across West Africa
                  </p>
                  <div className="text-lg font-bold text-blue-600">200+ Vehicles</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl mb-2">🛡️</div>
                  <h3 className="font-semibold mb-2">Insurance & Safety</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Comprehensive insurance coverage, verified owners, 24/7 support
                  </p>
                  <div className="text-lg font-bold text-green-600">100% Coverage</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl mb-2">📍</div>
                  <h3 className="font-semibold mb-2">Multi-Country</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Available in Togo, Ghana, Nigeria, Côte d'Ivoire with local support
                  </p>
                  <div className="text-lg font-bold text-purple-600">4 Countries</div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <Button 
                  size="lg"
                  onClick={() => navigate('/car-rental')}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Car className="h-5 w-5 mr-2" />
                  Start Renting Cars
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cleaning Tab */}
        <TabsContent value="cleaning" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brush className="h-6 w-6 text-green-600" />
                Professional Cleaning Service Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl mb-2">🔄</div>
                  <h3 className="font-semibold mb-2">Automatic System</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Mandatory professional cleaning triggered automatically in big cities
                  </p>
                  <div className="text-lg font-bold text-green-600">100% Compliance</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl mb-2">👥</div>
                  <h3 className="font-semibold mb-2">Certified Teams</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Professional cleaning teams verified and trained for hospitality standards
                  </p>
                  <div className="text-lg font-bold text-blue-600">150+ Cleaners</div>
                </div>

                <div className="text-center">
                  <div className="text-3xl mb-2">⭐</div>
                  <h3 className="font-semibold mb-2">Quality Assurance</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Photo documentation, multi-party rating system, quality guarantees
                  </p>
                  <div className="text-lg font-bold text-orange-600">4.8/5 Rating</div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <Button 
                  size="lg"
                  onClick={() => navigate('/cleaning-services')}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Brush className="h-5 w-5 mr-2" />
                  Manage Cleaning Services
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recent Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Service Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <Card key={activity.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          activity.type === 'car-rental' ? 'bg-blue-100' : 'bg-green-100'
                        }`}>
                          <div className={getActivityColor(activity.type)}>
                            {getActivityIcon(activity.type)}
                          </div>
                        </div>
                        <div>
                          <div className="font-medium">{activity.action}</div>
                          <div className="text-sm text-gray-600">{activity.details}</div>
                          <div className="text-xs text-gray-500">
                            {activity.timestamp.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(activity.status)}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default WezonServicesOverview;