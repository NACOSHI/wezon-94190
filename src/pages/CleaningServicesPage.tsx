import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import CleaningServices from '@/components/CleaningServices';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SEOHead } from '@/components/optimization/SEOHead';

const CleaningServicesPage = () => {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<'host' | 'cleaner' | 'guest'>('guest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        // Fetch actual role from database instead of email pattern matching
        const { data: role, error } = await supabase.rpc('get_user_primary_role', {
          p_user_id: user.id
        });
        
        if (error) {
          console.error('Error fetching user role:', error);
          setUserRole('guest');
        } else {
          // Map database roles to component-expected roles
          // Note: 'cleaner' role would need to be added to the app_role enum if needed
          // For now, hosts can also manage cleaning, users are guests
          if (role === 'host') {
            setUserRole('host');
          } else if (role === 'admin') {
            // Admins can act as hosts for cleaning management
            setUserRole('host');
          } else {
            setUserRole('guest');
          }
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
      <SEOHead
        title="Services de Ménage Professionnels | Wezon"
        description="Réservez un nettoyage de propriété à la demande ou planifié à Lomé, Cotonou, Accra et Abidjan. Inspection photo automatique et inventaire suivi."
        keywords="ménage Lomé, nettoyage Airbnb, cleaning service West Africa, ménage location courte durée"
      />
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