import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  BarChart3,
  Search,
  Calendar,
  Shield,
  Smartphone,
  TreePine,
  Zap,
  Users,
  TrendingUp,
  Award,
  Star,
  MessageSquare,
  Settings,
  Globe,
  ChevronRight,
  Activity,
  DollarSign,
  Target,
  Lightbulb,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';

// Import our new components
import SmartSearchRecommendation from './SmartSearchRecommendation';
import AdvancedBookingSystem from './AdvancedBookingSystem';
import InvestorDashboard from './InvestorDashboard';
import CompetitiveAdvantageFeatures from './CompetitiveAdvantageFeatures';

interface FeatureCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'search' | 'booking' | 'analytics' | 'competitive' | 'core';
  status: 'active' | 'beta' | 'new' | 'premium';
  metrics?: {
    label: string;
    value: string;
    trend: 'up' | 'down' | 'stable';
  };
  component?: React.ComponentType;
}

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: () => void;
  priority: 'high' | 'medium' | 'low';
}

const EnhancedAppDashboard = () => {
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);

  // Define all enhanced features
  const features: FeatureCard[] = [
    {
      id: 'smart-search',
      title: 'AI-Powered Smart Search',
      description: 'Advanced search with AI recommendations and predictive pricing',
      icon: <Search className="h-6 w-6" />,
      category: 'search',
      status: 'new',
      metrics: {
        label: 'Search Success Rate',
        value: '94.7%',
        trend: 'up'
      },
      component: SmartSearchRecommendation
    },
    {
      id: 'advanced-booking',
      title: 'Advanced Booking System',
      description: 'Instant booking with smart pricing and group features',
      icon: <Calendar className="h-6 w-6" />,
      category: 'booking',
      status: 'active',
      metrics: {
        label: 'Booking Conversion',
        value: '87.3%',
        trend: 'up'
      },
      component: AdvancedBookingSystem
    },
    {
      id: 'investor-dashboard',
      title: 'Business Intelligence',
      description: 'Comprehensive analytics and investor-grade insights',
      icon: <BarChart3 className="h-6 w-6" />,
      category: 'analytics',
      status: 'premium',
      metrics: {
        label: 'Revenue Growth',
        value: '+23.5%',
        trend: 'up'
      },
      component: InvestorDashboard
    },
    {
      id: 'competitive-features',
      title: 'Competitive Advantage Hub',
      description: 'Blockchain, IoT, sustainability and AI automation',
      icon: <Shield className="h-6 w-6" />,
      category: 'competitive',
      status: 'beta',
      metrics: {
        label: 'Market Advantage',
        value: '156%',
        trend: 'up'
      },
      component: CompetitiveAdvantageFeatures
    }
  ];

  // Quick actions for immediate access
  const quickActions: QuickAction[] = [
    {
      id: 'quick-search',
      title: 'Quick Property Search',
      description: 'Find perfect properties instantly',
      icon: <Search className="h-5 w-5" />,
      action: () => setActiveFeature('smart-search'),
      priority: 'high'
    },
    {
      id: 'instant-book',
      title: 'Instant Booking',
      description: 'Book now, pay later options',
      icon: <Calendar className="h-5 w-5" />,
      action: () => setActiveFeature('advanced-booking'),
      priority: 'high'
    },
    {
      id: 'analytics',
      title: 'Live Analytics',
      description: 'Real-time business insights',
      icon: <BarChart3 className="h-5 w-5" />,
      action: () => setActiveFeature('investor-dashboard'),
      priority: 'medium'
    },
    {
      id: 'smart-home',
      title: 'Smart Controls',
      description: 'IoT device management',
      icon: <Smartphone className="h-5 w-5" />,
      action: () => setActiveFeature('competitive-features'),
      priority: 'medium'
    }
  ];

  // Live metrics simulation
  const [liveMetrics, setLiveMetrics] = useState({
    activeUsers: 2847,
    bookingsToday: 156,
    revenue: 45230,
    satisfaction: 4.8
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMetrics(prev => ({
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 10 - 5),
        bookingsToday: prev.bookingsToday + Math.floor(Math.random() * 3),
        revenue: prev.revenue + Math.floor(Math.random() * 500),
        satisfaction: Math.max(4.0, Math.min(5.0, prev.satisfaction + (Math.random() * 0.2 - 0.1)))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-500 text-white text-xs">NEW</Badge>;
      case 'beta':
        return <Badge className="bg-orange-500 text-white text-xs">BETA</Badge>;
      case 'premium':
        return <Badge className="bg-purple-500 text-white text-xs">PREMIUM</Badge>;
      default:
        return <Badge className="bg-green-500 text-white text-xs">ACTIVE</Badge>;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'search': return 'from-blue-500 to-cyan-500';
      case 'booking': return 'from-green-500 to-emerald-500';
      case 'analytics': return 'from-purple-500 to-pink-500';
      case 'competitive': return 'from-orange-500 to-red-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const renderActiveFeature = () => {
    const feature = features.find(f => f.id === activeFeature);
    if (!feature || !feature.component) return null;
    
    const Component = feature.component;
    return <Component />;
  };

  if (activeFeature) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="sticky top-0 z-50 bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={() => setActiveFeature(null)}
                className="flex items-center gap-2"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Back to Dashboard
              </Button>
              <div className="flex items-center gap-4">
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <Award className="h-4 w-4 mr-2" />
                  Premium Feature
                </Badge>
              </div>
            </div>
          </div>
        </div>
        
        <div className="container mx-auto px-4 py-6">
          {renderActiveFeature()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                WEZON Enhanced
              </h1>
              <Badge className="bg-gradient-to-r from-green-400 to-blue-500 text-white">
                <Star className="h-4 w-4 mr-1" />
                Next-Gen Platform
              </Badge>
            </div>
            
            <div className="flex items-center gap-3">
              <Dialog open={isDashboardOpen} onOpenChange={setIsDashboardOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600">
                    <Activity className="h-4 w-4 mr-2" />
                    Live Metrics
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Live Platform Metrics</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="text-center p-4">
                      <Users className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                      <div className="text-2xl font-bold">{liveMetrics.activeUsers.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Active Users</div>
                    </Card>
                    <Card className="text-center p-4">
                      <Calendar className="h-8 w-8 mx-auto text-green-500 mb-2" />
                      <div className="text-2xl font-bold">{liveMetrics.bookingsToday}</div>
                      <div className="text-sm text-gray-600">Bookings Today</div>
                    </Card>
                    <Card className="text-center p-4">
                      <DollarSign className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                      <div className="text-2xl font-bold">${liveMetrics.revenue.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Revenue Today</div>
                    </Card>
                    <Card className="text-center p-4">
                      <Star className="h-8 w-8 mx-auto text-orange-500 mb-2" />
                      <div className="text-2xl font-bold">{liveMetrics.satisfaction.toFixed(1)}</div>
                      <div className="text-sm text-gray-600">Satisfaction</div>
                    </Card>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            <span className="text-sm font-medium text-gray-600 whitespace-nowrap mr-2">Quick Actions:</span>
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="ghost"
                size="sm"
                onClick={action.action}
                className="flex items-center gap-2 whitespace-nowrap hover:bg-blue-50"
              >
                {action.icon}
                {action.title}
                {action.priority === 'high' && (
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                )}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to the Future of Hospitality
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience WEZON's next-generation platform with AI-powered search, advanced booking systems, 
            blockchain verification, IoT integration, and comprehensive business intelligence.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {features.map((feature) => (
            <Card 
              key={feature.id} 
              className="group hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
              onClick={() => setActiveFeature(feature.id)}
            >
              <div className={`h-2 bg-gradient-to-r ${getCategoryColor(feature.category)}`}></div>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${getCategoryColor(feature.category)} text-white group-hover:scale-110 transition-transform`}>
                      {feature.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg group-hover:text-blue-600 transition-colors">
                        {feature.title}
                      </CardTitle>
                      {getStatusBadge(feature.status)}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                
                {feature.metrics && (
                  <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                    <div>
                      <div className="text-sm text-gray-600">{feature.metrics.label}</div>
                      <div className="font-bold text-lg">{feature.metrics.value}</div>
                    </div>
                    <div className={`flex items-center gap-1 ${
                      feature.metrics.trend === 'up' ? 'text-green-500' :
                      feature.metrics.trend === 'down' ? 'text-red-500' : 'text-gray-500'
                    }`}>
                      <TrendingUp className={`h-4 w-4 ${
                        feature.metrics.trend === 'down' ? 'rotate-180' : ''
                      }`} />
                      <span className="text-sm font-medium">
                        {feature.metrics.trend === 'up' ? 'Growing' :
                         feature.metrics.trend === 'down' ? 'Declining' : 'Stable'}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Competitive Advantages */}
        <Card className="bg-gradient-to-r from-purple-900 via-blue-900 to-purple-900 text-white mb-12">
          <CardHeader>
            <CardTitle className="text-2xl text-center">🚀 WEZON Competitive Advantages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <Shield className="h-12 w-12 mx-auto mb-3 text-blue-300" />
                <h3 className="font-semibold mb-2">Blockchain Security</h3>
                <p className="text-sm opacity-90">Immutable property verification and secure transactions</p>
              </div>
              <div className="text-center">
                <Smartphone className="h-12 w-12 mx-auto mb-3 text-green-300" />
                <h3 className="font-semibold mb-2">IoT Integration</h3>
                <p className="text-sm opacity-90">Smart home controls and real-time monitoring</p>
              </div>
              <div className="text-center">
                <TreePine className="h-12 w-12 mx-auto mb-3 text-green-300" />
                <h3 className="font-semibold mb-2">Sustainability Focus</h3>
                <p className="text-sm opacity-90">ESG tracking and carbon-neutral properties</p>
              </div>
              <div className="text-center">
                <Lightbulb className="h-12 w-12 mx-auto mb-3 text-yellow-300" />
                <h3 className="font-semibold mb-2">AI Automation</h3>
                <p className="text-sm opacity-90">Predictive insights and smart recommendations</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="p-8">
              <Award className="h-16 w-16 mx-auto text-green-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Experience Next-Generation Hospitality
              </h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Join thousands of hosts and guests already using WEZON's advanced features. 
                From AI-powered search to blockchain security, we're setting new industry standards.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                  onClick={() => setActiveFeature('smart-search')}
                >
                  <Search className="h-5 w-5 mr-2" />
                  Try Smart Search
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={() => setActiveFeature('competitive-features')}
                >
                  <Shield className="h-5 w-5 mr-2" />
                  Explore Advanced Features
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EnhancedAppDashboard;