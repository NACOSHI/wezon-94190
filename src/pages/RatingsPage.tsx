import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import RatingSystem from '@/components/RatingSystem';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const RatingsPage = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();
  }, []);

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading ratings system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="browse">Browse Ratings</TabsTrigger>
            <TabsTrigger value="give">Give Rating</TabsTrigger>
            <TabsTrigger value="manage">Manage Ratings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="browse">
            <RatingSystem
              view="view-ratings"
              userId={user.id}
            />
          </TabsContent>
          
          <TabsContent value="give">
            <RatingSystem
              view="give-rating"
              userId={user.id}
              serviceData={{
                serviceId: 'demo_service',
                serviceName: 'Demo Service',
                serviceType: 'host',
                bookingId: 'demo_booking'
              }}
            />
          </TabsContent>
          
          <TabsContent value="manage">
            <RatingSystem
              view="manage-ratings"
              userId={user.id}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default RatingsPage;