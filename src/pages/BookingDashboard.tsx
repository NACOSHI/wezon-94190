import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import BookingIntegration from '@/components/BookingIntegration';
import { Loader2 } from 'lucide-react';

const BookingDashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<'host' | 'guest'>('guest');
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
          setUserRole(role === 'host' ? 'host' : 'guest');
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
          <p>Loading booking dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <BookingIntegration
        userId={user.id}
        userRole={userRole}
      />
    </div>
  );
};

export default BookingDashboard;