import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign, 
  Users, 
  Home, 
  Globe,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Zap,
  Brain,
  MapPin,
  Calendar,
  CreditCard,
  Shield,
  Rocket,
  LineChart,
  MousePointer,
  Clock,
  Star
} from 'lucide-react';

interface MetricCard {
  title: string;
  value: string | number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: React.ComponentType<any>;
  trend?: number[];
  target?: number;
  description?: string;
}

interface RegionalData {
  region: string;
  revenue: number;
  bookings: number;
  growth: number;
  marketShare: number;
  averageRate: number;
}

interface PredictiveInsight {
  type: 'revenue' | 'demand' | 'expansion' | 'risk';
  title: string;
  prediction: string;
  confidence: number;
  timeframe: string;
  impact: 'high' | 'medium' | 'low';
  recommendation: string;
}

const InvestorDashboard = () => {
  const [activeTimeframe, setActiveTimeframe] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [realTimeMetrics, setRealTimeMetrics] = useState({
    activeUsers: 1247,
    liveBookings: 23,
    revenue: 48792,
    conversionRate: 12.4
  });

  // Key Performance Metrics
  const kpiMetrics: MetricCard[] = [
    {
      title: 'Total Revenue',
      value: '$2.4M',
      change: 23.5,
      changeType: 'increase',
      icon: DollarSign,
      trend: [100, 120, 115, 140, 160, 180, 200],
      target: 85,
      description: 'Monthly recurring revenue'
    },
    {
      title: 'Active Users',
      value: '84.2K',
      change: 12.8,
      changeType: 'increase',
      icon: Users,
      trend: [50, 65, 70, 85, 90, 95, 100],
      target: 78,
      description: 'Monthly active users'
    },
    {
      title: 'Properties Listed',
      value: '12.5K',
      change: 8.3,
      changeType: 'increase',
      icon: Home,
      trend: [80, 85, 82, 88, 92, 95, 98],
      target: 90,
      description: 'Total active listings'
    },
    {
      title: 'Occupancy Rate',
      value: '87.4%',
      change: 5.2,
      changeType: 'increase',
      icon: Activity,
      trend: [70, 75, 78, 82, 85, 87, 87.4],
      target: 85,
      description: 'Average occupancy'
    },
    {
      title: 'Market Coverage',
      value: '13 Countries',
      change: 18.2,
      changeType: 'increase',
      icon: Globe,
      trend: [8, 9, 10, 11, 11, 12, 13],
      target: 92,
      description: 'Geographic expansion'
    },
    {
      title: 'Customer LTV',
      value: '$1,247',
      change: 15.7,
      changeType: 'increase',
      icon: Target,
      trend: [800, 900, 950, 1100, 1200, 1220, 1247],
      target: 88,
      description: 'Lifetime value'
    }
  ];

  // Regional Performance Data
  const regionalData: RegionalData[] = [
    {
      region: 'West Africa',
      revenue: 890000,
      bookings: 5234,
      growth: 34.2,
      marketShare: 45.8,
      averageRate: 85
    },
    {
      region: 'Central Africa',
      revenue: 445000,
      bookings: 2867,
      growth: 28.7,
      marketShare: 23.4,
      averageRate: 78
    },
    {
      region: 'East Africa',
      revenue: 320000,
      bookings: 1943,
      growth: 41.5,
      marketShare: 18.2,
      averageRate: 92
    },
    {
      region: 'North Africa',
      revenue: 185000,
      bookings: 1124,
      growth: 22.1,
      marketShare: 8.5,
      averageRate: 95
    },
    {
      region: 'International',
      revenue: 95000,
      bookings: 612,
      growth: 67.3,
      marketShare: 4.1,
      averageRate: 125
    }
  ];

  // AI-Powered Predictive Insights
  const predictiveInsights: PredictiveInsight[] = [
    {
      type: 'revenue',
      title: 'Q4 Revenue Projection',
      prediction: '$3.8M projected revenue',
      confidence: 94,
      timeframe: 'Next 3 months',
      impact: 'high',
      recommendation: 'Increase marketing spend by 25% in high-growth regions'
    },
    {
      type: 'demand',
      title: 'Peak Season Demand',
      prediction: '156% demand increase expected',
      confidence: 89,
      timeframe: 'Dec 2025 - Jan 2026',
      impact: 'high',
      recommendation: 'Prepare inventory and scale customer support team'
    },
    {
      type: 'expansion',
      title: 'Market Expansion Opportunity',
      prediction: 'Tanzania & Kenya markets ready',
      confidence: 78,
      timeframe: 'Q1 2026',
      impact: 'medium',
      recommendation: 'Allocate $500K for East Africa expansion'
    },
    {
      type: 'risk',
      title: 'Competitive Pressure',
      prediction: 'New competitor entering market',
      confidence: 71,
      timeframe: 'Next 6 months',
      impact: 'medium',
      recommendation: 'Strengthen unique value propositions and customer loyalty'
    }
  ];

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeMetrics(prev => ({
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 20) - 10,
        liveBookings: Math.max(0, prev.liveBookings + Math.floor(Math.random() * 6) - 3),
        revenue: prev.revenue + Math.floor(Math.random() * 1000) - 500,
        conversionRate: Math.max(0, prev.conversionRate + (Math.random() * 2 - 1))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getChangeIcon = (changeType: string) => {
    return changeType === 'increase' ? 
      <TrendingUp className="h-4 w-4 text-green-500" /> : 
      <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Business Intelligence</h1>
          <p className="text-gray-600">Investor-grade analytics and insights</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-green-500 text-white">
            <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
            Live Data
          </Badge>
          <div className="text-sm text-gray-500">
            Updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Real-time Metrics Bar */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{realTimeMetrics.activeUsers.toLocaleString()}</div>
              <div className="text-xs opacity-90">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{realTimeMetrics.liveBookings}</div>
              <div className="text-xs opacity-90">Live Bookings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{formatCurrency(realTimeMetrics.revenue)}</div>
              <div className="text-xs opacity-90">Today's Revenue</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{realTimeMetrics.conversionRate.toFixed(1)}%</div>
              <div className="text-xs opacity-90">Conversion Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Time Period Selector */}
      <div className="flex items-center gap-2">
        {(['7d', '30d', '90d', '1y'] as const).map(period => (
          <Button
            key={period}
            variant={activeTimeframe === period ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTimeframe(period)}
          >
            {period === '7d' ? 'Last 7 days' :
             period === '30d' ? 'Last 30 days' :
             period === '90d' ? 'Last 90 days' : 'Last year'}
          </Button>
        ))}
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiMetrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <IconComponent className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="flex items-center gap-2">
                    {getChangeIcon(metric.changeType)}
                    <span className={`text-sm font-medium ${
                      metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {metric.change > 0 ? '+' : ''}{metric.change}%
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900">{metric.title}</h3>
                  <div className="text-3xl font-bold text-gray-900">{metric.value}</div>
                  <div className="text-sm text-gray-600">{metric.description}</div>
                </div>

                {metric.target && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Target Progress</span>
                      <span>{metric.target}%</span>
                    </div>
                    <Progress value={metric.target} className="h-2" />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="performance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="regional">Regional</TabsTrigger>
          <TabsTrigger value="predictions">AI Insights</TabsTrigger>
          <TabsTrigger value="competitive">Competitive</TabsTrigger>
        </TabsList>

        {/* Performance Analytics */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Revenue Growth Trajectory
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-3xl font-bold text-green-600">$2.4M</div>
                  <div className="text-sm text-gray-600">Monthly recurring revenue</div>
                  <div className="h-32 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg flex items-end p-4">
                    <div className="w-full flex items-end justify-between gap-1">
                      {[40, 55, 48, 65, 78, 85, 100].map((height, index) => (
                        <div
                          key={index}
                          className="bg-gradient-to-t from-green-500 to-blue-500 rounded-t"
                          style={{ height: `${height}%`, width: '12%' }}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                    <span>Jul</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Revenue Sources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded"></div>
                        <span className="text-sm">Accommodation</span>
                      </div>
                      <span className="font-medium">68%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-500 rounded"></div>
                        <span className="text-sm">Service Fees</span>
                      </div>
                      <span className="font-medium">18%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded"></div>
                        <span className="text-sm">Premium Features</span>
                      </div>
                      <span className="font-medium">9%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-purple-500 rounded"></div>
                        <span className="text-sm">Partnerships</span>
                      </div>
                      <span className="font-medium">5%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Regional Performance */}
        <TabsContent value="regional" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Regional Performance Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {regionalData.map((region, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{region.region}</h4>
                      <Badge className={`${
                        region.growth > 30 ? 'bg-green-500' :
                        region.growth > 20 ? 'bg-orange-500' : 'bg-gray-500'
                      } text-white`}>
                        +{region.growth}%
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-gray-600">Revenue</div>
                        <div className="font-medium">{formatCurrency(region.revenue)}</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Bookings</div>
                        <div className="font-medium">{region.bookings.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Market Share</div>
                        <div className="font-medium">{region.marketShare}%</div>
                      </div>
                      <div>
                        <div className="text-gray-600">Avg Rate</div>
                        <div className="font-medium">${region.averageRate}</div>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <Progress value={region.marketShare} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Predictions */}
        <TabsContent value="predictions" className="space-y-6">
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                AI-Powered Predictive Insights
                <Badge className="bg-purple-500 text-white text-xs">Advanced Analytics</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {predictiveInsights.map((insight, index) => (
                  <div key={index} className="p-4 bg-white rounded-lg border">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          insight.type === 'revenue' ? 'bg-green-100' :
                          insight.type === 'demand' ? 'bg-blue-100' :
                          insight.type === 'expansion' ? 'bg-orange-100' : 'bg-red-100'
                        }`}>
                          {insight.type === 'revenue' && <DollarSign className="h-5 w-5 text-green-600" />}
                          {insight.type === 'demand' && <TrendingUp className="h-5 w-5 text-blue-600" />}
                          {insight.type === 'expansion' && <Globe className="h-5 w-5 text-orange-600" />}
                          {insight.type === 'risk' && <Shield className="h-5 w-5 text-red-600" />}
                        </div>
                        <div>
                          <h4 className="font-semibold">{insight.title}</h4>
                          <p className="text-sm text-gray-600">{insight.timeframe}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={`${
                          insight.impact === 'high' ? 'bg-red-100 text-red-700' :
                          insight.impact === 'medium' ? 'bg-orange-100 text-orange-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {insight.impact.toUpperCase()} IMPACT
                        </Badge>
                        <div className="text-xs text-gray-500 mt-1">
                          {insight.confidence}% confidence
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="font-medium text-lg">{insight.prediction}</div>
                      <div className="text-sm text-gray-600">
                        <strong>Recommendation:</strong> {insight.recommendation}
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <Progress value={insight.confidence} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Competitive Analysis */}
        <TabsContent value="competitive" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Market Position</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>WEZON (You)</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-orange-200 h-3 rounded">
                        <div className="w-16 bg-orange-500 h-3 rounded"></div>
                      </div>
                      <span className="text-sm font-medium">32%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Competitor A</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 h-3 rounded">
                        <div className="w-12 bg-gray-500 h-3 rounded"></div>
                      </div>
                      <span className="text-sm font-medium">24%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Competitor B</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 h-3 rounded">
                        <div className="w-10 bg-gray-500 h-3 rounded"></div>
                      </div>
                      <span className="text-sm font-medium">18%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Others</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-gray-200 h-3 rounded">
                        <div className="w-8 bg-gray-400 h-3 rounded"></div>
                      </div>
                      <span className="text-sm font-medium">26%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Competitive Advantages</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Award className="h-5 w-5 text-gold-500" />
                    <div>
                      <div className="font-medium">Local Market Expertise</div>
                      <div className="text-sm text-gray-600">Deep West Africa knowledge</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Brain className="h-5 w-5 text-purple-500" />
                    <div>
                      <div className="font-medium">AI-Powered Matching</div>
                      <div className="text-sm text-gray-600">Superior recommendation engine</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-blue-500" />
                    <div>
                      <div className="font-medium">Multi-Language Support</div>
                      <div className="text-sm text-gray-600">13 languages including local dialects</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Zap className="h-5 w-5 text-orange-500" />
                    <div>
                      <div className="font-medium">Instant Booking</div>
                      <div className="text-sm text-gray-600">95% faster than competitors</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InvestorDashboard;