import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PropertyAnalytics {
  property_id: string;
  host_id: string;
  title: string;
  location: string;
  price_per_night: number;
  total_bookings: number;
  completed_bookings: number;
  active_bookings: number;
  total_revenue: number;
  avg_booking_value: number;
  avg_stay_length: number;
}

export interface CleaningSchedule {
  id: string;
  booking_id: string | null;
  property_id: string;
  host_id: string;
  scheduled_date: string;
  scheduled_time: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  cleaner_id: string | null;
  cleaner_notes: string | null;
  estimated_duration: number;
  actual_duration: number | null;
  cost: number | null;
  created_at: string;
  updated_at: string;
  property?: {
    title: string;
    location: string;
  };
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  bookings: number;
}

export const useHostAnalytics = (hostId: string | null) => {
  const [properties, setProperties] = useState<PropertyAnalytics[]>([]);
  const [cleaningSchedules, setCleaningSchedules] = useState<CleaningSchedule[]>([]);
  const [revenueHistory, setRevenueHistory] = useState<RevenueDataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!hostId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch property analytics
        const { data: propertiesData, error: propError } = await supabase
          .from('properties')
          .select(`
            id,
            host_id,
            title,
            location,
            price_per_night,
            bookings (
              id,
              status,
              total_price,
              check_in,
              check_out
            )
          `)
          .eq('host_id', hostId);

        if (propError) throw propError;

        // Transform to analytics format
        const analytics: PropertyAnalytics[] = (propertiesData || []).map(p => {
          const bookings = p.bookings || [];
          const completedBookings = bookings.filter((b: any) => b.status === 'completed');
          const activeBookings = bookings.filter((b: any) => b.status === 'confirmed');
          const revenueBookings = bookings.filter((b: any) => 
            b.status === 'completed' || b.status === 'confirmed'
          );
          
          const totalRevenue = revenueBookings.reduce((sum: number, b: any) => sum + (b.total_price || 0), 0);
          const avgValue = revenueBookings.length > 0 ? totalRevenue / revenueBookings.length : 0;
          const avgStay = revenueBookings.length > 0 
            ? revenueBookings.reduce((sum: number, b: any) => {
                const checkIn = new Date(b.check_in);
                const checkOut = new Date(b.check_out);
                return sum + Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
              }, 0) / revenueBookings.length
            : 0;

          return {
            property_id: p.id,
            host_id: p.host_id,
            title: p.title,
            location: p.location,
            price_per_night: p.price_per_night,
            total_bookings: bookings.length,
            completed_bookings: completedBookings.length,
            active_bookings: activeBookings.length,
            total_revenue: totalRevenue,
            avg_booking_value: avgValue,
            avg_stay_length: avgStay,
          };
        });

        setProperties(analytics);

        // Fetch cleaning schedules
        const { data: cleaningData, error: cleaningError } = await supabase
          .from('cleaning_schedules')
          .select(`
            *,
            property:properties(title, location)
          `)
          .eq('host_id', hostId)
          .order('scheduled_date', { ascending: true });

        if (cleaningError) throw cleaningError;
        setCleaningSchedules((cleaningData || []) as CleaningSchedule[]);

        // Generate revenue history (last 30 days)
        const { data: bookingsData } = await supabase
          .from('bookings')
          .select('total_price, check_out, status')
          .eq('host_id', hostId)
          .in('status', ['completed', 'confirmed'])
          .gte('check_out', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

        const revenueByDate: Record<string, { revenue: number; bookings: number }> = {};
        (bookingsData || []).forEach((b: any) => {
          const date = b.check_out;
          if (!revenueByDate[date]) {
            revenueByDate[date] = { revenue: 0, bookings: 0 };
          }
          revenueByDate[date].revenue += b.total_price || 0;
          revenueByDate[date].bookings += 1;
        });

        const history = Object.entries(revenueByDate)
          .map(([date, data]) => ({ date, ...data }))
          .sort((a, b) => a.date.localeCompare(b.date));

        setRevenueHistory(history);
      } catch (error) {
        console.error('Error fetching host analytics:', error);
        toast({
          title: 'Error',
          description: 'Failed to load analytics data',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Subscribe to cleaning schedule updates
    const channel = supabase
      .channel('cleaning-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cleaning_schedules',
          filter: `host_id=eq.${hostId}`,
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [hostId, toast]);

  const updateCleaningStatus = async (
    scheduleId: string,
    status: CleaningSchedule['status'],
    notes?: string
  ) => {
    const { error } = await supabase
      .from('cleaning_schedules')
      .update({ 
        status, 
        cleaner_notes: notes,
        actual_duration: status === 'completed' ? 120 : null 
      })
      .eq('id', scheduleId);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update cleaning status',
        variant: 'destructive',
      });
      return false;
    }

    toast({
      title: 'Updated',
      description: 'Cleaning status updated successfully',
    });
    return true;
  };

  const totals = {
    totalRevenue: properties.reduce((sum, p) => sum + p.total_revenue, 0),
    totalBookings: properties.reduce((sum, p) => sum + p.total_bookings, 0),
    totalProperties: properties.length,
    avgOccupancy: properties.length > 0 
      ? (properties.reduce((sum, p) => sum + p.active_bookings, 0) / properties.length) * 100 
      : 0,
    pendingCleanings: cleaningSchedules.filter(c => c.status === 'pending').length,
  };

  return {
    properties,
    cleaningSchedules,
    revenueHistory,
    totals,
    loading,
    updateCleaningStatus,
  };
};
