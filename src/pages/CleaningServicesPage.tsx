import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import CleaningServices from '@/components/CleaningServices';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const CleaningServicesPage = () => {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<'host' | 'cleaner' | 'guest'>('guest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        // Determine user role based on email or profile
        const email = user.email?.toLowerCase() || '';
        if (email.includes('cleaner')) {
          setUserRole('cleaner');
        } else if (email.includes('host')) {
          setUserRole('host');
        } else {
          setUserRole('guest');
        }
      }
      
      setLoading(false);
    };

    getUser();
  }, []);

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading cleaning services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="services">Available Services</TabsTrigger>
            <TabsTrigger value="history">Service History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard">
            <CleaningServices
              userRole={userRole}
              userId={user.id}
            />
          </TabsContent>
          
          <TabsContent value="services">
            <CleaningServices
              userRole={userRole}
              userId={user.id}
            />
          </TabsContent>
          
          <TabsContent value="history">
            <CleaningServices
              userRole={userRole}
              userId={user.id}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CleaningServicesPage;