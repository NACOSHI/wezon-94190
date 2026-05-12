import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MultiPropertyDashboard } from '@/components/host/MultiPropertyDashboard';
import PricingSuggestions from '@/components/host/PricingSuggestions';
import InventoryTracker from '@/components/host/InventoryTracker';
import { Button } from '@/components/ui/button';
import { Loader2, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HostDashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center max-w-md mx-auto p-6">
          <h2 className="text-2xl font-bold mb-4">Host Dashboard</h2>
          <p className="text-muted-foreground mb-6">
            Please sign in to access your host dashboard and manage your properties.
          </p>
          <Button onClick={() => navigate('/auth')} className="w-full">
            <LogIn className="h-4 w-4 mr-2" />
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MultiPropertyDashboard />
      <div className="container mx-auto p-4 grid gap-4 md:grid-cols-2">
        <PricingSuggestions hostId={user.id} />
        <InventoryTracker hostId={user.id} />
      </div>
    </div>
  );
};

export default HostDashboard;
