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
        // In a real app, you would determine user role from database/profile
        // For demo purposes, we'll simulate this
        const isHost = user?.email?.includes('host') || false;
        setUserRole(isHost ? 'host' : 'guest');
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