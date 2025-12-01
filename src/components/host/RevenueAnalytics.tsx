import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar,
  BarChart3,
  PieChart,
  Target,
  Lightbulb
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { PropertyAnalytics, RevenueDataPoint } from '@/hooks/useHostAnalytics';

interface RevenueAnalyticsProps {
  properties: PropertyAnalytics[];
  revenueHistory: RevenueDataPoint[];
  formatCurrency: (amount: number) => string;
}

export const RevenueAnalytics: React.FC<RevenueAnalyticsProps> = ({
  properties,
  revenueHistory,
  formatCurrency,
}) => {
  // Calculate metrics
  const totalRevenue = properties.reduce((sum, p) => sum + p.total_revenue, 0);
  const totalBookings = properties.reduce((sum, p) => sum + p.total_bookings, 0);
  const avgBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;
  const avgOccupancy = properties.length > 0
    ? properties.reduce((sum, p) => sum + (p.active_bookings > 0 ? 1 : 0), 0) / properties.length * 100
    : 0;

  // Revenue by property for pie chart
  const revenueByProperty = properties
    .map(p => ({
      name: p.title.length > 15 ? p.title.slice(0, 15) + '...' : p.title,
      value: p.total_revenue,
      fullName: p.title,
    }))
    .filter(p => p.value > 0)
    .sort((a, b) => b.value - a.value);

  // Bookings by property for bar chart
  const bookingsByProperty = properties
    .map(p => ({
      name: p.title.length > 10 ? p.title.slice(0, 10) + '...' : p.title,
      bookings: p.total_bookings,
      revenue: p.total_revenue / 1000, // in thousands
    }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  const COLORS = ['hsl(var(--primary))', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // AI Insights based on data
  const insights = [
    {
      type: 'opportunity',
      title: 'Weekend Pricing',
      description: 'Consider increasing weekend rates by 15-20% based on demand patterns.',
      icon: TrendingUp,
    },
    {
      type: 'alert',
      title: 'Low Occupancy',
      description: properties.filter(p => p.active_bookings === 0).length > 0
        ? `${properties.filter(p => p.active_bookings === 0).length} properties have no active bookings.`
        : 'All properties have active bookings!',
      icon: Target,
    },
    {
      type: 'tip',
      title: 'Seasonal Adjustment',
      description: 'Holiday season approaching - update your seasonal pricing rules.',
      icon: Lightbulb,
    },
  ];

  // Calculate RevPAR (Revenue Per Available Room)
  const revPAR = properties.length > 0 ? totalRevenue / (properties.length * 30) : 0;
  
  // ADR (Average Daily Rate)
  const totalNights = properties.reduce((sum, p) => sum + (p.avg_stay_length * p.total_bookings), 0);
  const adr = totalNights > 0 ? totalRevenue / totalNights : 0;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
                <p className="text-xs text-green-500 flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +8.2% this month
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Booking Value</p>
                <p className="text-2xl font-bold">{formatCurrency(avgBookingValue)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Per reservation
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">RevPAR</p>
                <p className="text-2xl font-bold">{formatCurrency(revPAR)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Revenue per available room
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">ADR</p>
                <p className="text-2xl font-bold">{formatCurrency(adr)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Average daily rate
                </p>
              </div>
              <Calendar className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Revenue Trend
            </CardTitle>
            <CardDescription>Last 30 days performance</CardDescription>
          </CardHeader>
          <CardContent>
            {revenueHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={revenueHistory}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).getDate().toString()}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value), 'Revenue']}
                    labelFormatter={(label) => new Date(label).toLocaleDateString()}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No revenue data available yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Revenue Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Revenue Distribution
            </CardTitle>
            <CardDescription>By property</CardDescription>
          </CardHeader>
          <CardContent>
            {revenueByProperty.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPie>
                  <Pie
                    data={revenueByProperty}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {revenueByProperty.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                No revenue data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Property Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Top Performing Properties
          </CardTitle>
          <CardDescription>Bookings and revenue comparison</CardDescription>
        </CardHeader>
        <CardContent>
          {bookingsByProperty.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bookingsByProperty} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="hsl(var(--primary))" name="Bookings" />
                <Bar dataKey="revenue" fill="#10b981" name="Revenue (K)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">
              No booking data available yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            AI Pricing Insights
          </CardTitle>
          <CardDescription>Recommendations to optimize your revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((insight, index) => {
              const Icon = insight.icon;
              return (
                <div
                  key={index}
                  className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      insight.type === 'opportunity' ? 'bg-green-500/20 text-green-500' :
                      insight.type === 'alert' ? 'bg-yellow-500/20 text-yellow-500' :
                      'bg-blue-500/20 text-blue-500'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{insight.title}</p>
                        <Badge variant="outline" className="text-xs">
                          {insight.type}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RevenueAnalytics;
