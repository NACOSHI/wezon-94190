import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import RealtimeChat from './RealtimeChat';
import RealtimeBookingStatus from './RealtimeBookingStatus';
import UserPresenceIndicator from './UserPresenceIndicator';
import NotificationCenter from './NotificationCenter';
import { usePerformanceOptimization } from '@/hooks/usePerformanceOptimization';
import { 
  MessageCircle, 
  Calendar, 
  Users, 
  Wifi, 
  WifiOff, 
  Battery,
  Signal
} from 'lucide-react';

const RealtimeDashboard: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBooking, setSelectedBooking] = useState<string | null>(null);
  
  const {
    connectionQuality,
    batteryOptimization,
    shouldReduceAnimations,
    shouldReduceUpdates
  } = usePerformanceOptimization();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleChatClick = (bookingId: string) => {
    setSelectedBooking(bookingId);
    setActiveTab('chat');
  };

  const getConnectionIcon = () => {
    switch (connectionQuality.quality) {
      case 'good':
        return <Wifi className="h-4 w-4 text-green-500" />;
      case 'poor':
        return <Signal className="h-4 w-4 text-yellow-500" />;
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-500" />;
      default:
        return <Wifi className="h-4 w-4 text-gray-500" />;
    }
  };

  const getBatteryColor = () => {
    if (!batteryOptimization.batteryInfo) return 'text-gray-500';
    if (batteryOptimization.isLowBattery) return 'text-red-500';
    if (batteryOptimization.batteryInfo.level < 0.5) return 'text-yellow-500';
    return 'text-green-500';
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Welcome to Wezon Realtime</h2>
          <p className="text-muted-foreground">Please sign in to access real-time features</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header with Performance Indicators */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Wezon Realtime Dashboard</h1>
          <p className="text-muted-foreground">Stay connected with live updates</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Performance Indicators */}
          <div className="flex items-center gap-2 text-sm">
            {getConnectionIcon()}
            <span className="hidden sm:inline">
              {connectionQuality.quality} 
              {connectionQuality.downloadSpeed > 0 && (
                <span className="text-muted-foreground ml-1">
                  ({connectionQuality.downloadSpeed} Mbps)
                </span>
              )}
            </span>
          </div>
          
          {batteryOptimization.batteryInfo && (
            <div className={`flex items-center gap-2 text-sm ${getBatteryColor()}`}>
              <Battery className="h-4 w-4" />
              <span className="hidden sm:inline">
                {Math.round(batteryOptimization.batteryInfo.level * 100)}%
              </span>
            </div>
          )}
          
          <UserPresenceIndicator userId={user.id} roomId="dashboard" />
          <NotificationCenter userId={user.id} />
        </div>
      </div>

      {/* Performance Warning */}
      {(shouldReduceAnimations || shouldReduceUpdates) && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-yellow-800">
              <Signal className="h-4 w-4" />
              <span>
                Performance mode active: 
                {shouldReduceAnimations && ' Reduced animations'}
                {shouldReduceUpdates && ' Slower updates'}
                {connectionQuality.quality === 'poor' && ' Poor connection detected'}
                {batteryOptimization.isLowBattery && ' Low battery mode'}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="presence">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Bookings</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">
                  +2 from last week
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unread Messages</CardTitle>
                <MessageCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">7</div>
                <p className="text-xs text-muted-foreground">
                  Across 3 conversations
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Online Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">
                  +5 from last hour
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Booking confirmed</p>
                      <p className="text-xs text-muted-foreground">Hotel Ivoire - 2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">New message received</p>
                      <p className="text-xs text-muted-foreground">From host - 5 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Payment processed</p>
                      <p className="text-xs text-muted-foreground">Restaurant booking - 1 hour ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <button
                  onClick={() => setActiveTab('bookings')}
                  className="w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="font-medium">View All Bookings</div>
                  <div className="text-sm text-muted-foreground">Manage your reservations</div>
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className="w-full text-left p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="font-medium">Open Chat</div>
                  <div className="text-sm text-muted-foreground">Message hosts and agents</div>
                </button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="bookings">
          <RealtimeBookingStatus userId={user.id} onChatClick={handleChatClick} />
        </TabsContent>

        <TabsContent value="chat">
          <RealtimeChat userId={user.id} conversationId={selectedBooking || undefined} />
        </TabsContent>

        <TabsContent value="presence">
          <Card>
            <CardHeader>
              <CardTitle>Online Users</CardTitle>
            </CardHeader>
            <CardContent>
              <UserPresenceIndicator userId={user.id} roomId="dashboard" showUserList={true} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default RealtimeDashboard;