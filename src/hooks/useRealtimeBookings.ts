import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RealtimeBooking {
  id: string;
  status: string;
  property_id?: string;
  restaurant_id?: string;
  guest_id?: string;
  host_id?: string;
  user_id?: string;
  total_price?: number;
  created_at: string;
  updated_at: string;
}

export const useRealtimeBookings = (userId: string | null) => {
  const [bookings, setBookings] = useState<RealtimeBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (!userId) return;

    // Initial fetch of bookings
    const fetchBookings = async () => {
      try {
        const { data: propertyBookings } = await supabase
          .from('bookings')
          .select('*')
          .or(`guest_id.eq.${userId},host_id.eq.${userId}`)
          .order('created_at', { ascending: false });

        const { data: restaurantBookings } = await supabase
          .from('restaurant_bookings')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        const allBookings = [
          ...(propertyBookings || []),
          ...(restaurantBookings || [])
        ];

        setBookings(allBookings);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching bookings:', error);
        setLoading(false);
      }
    };

    fetchBookings();

    // Set up real-time subscriptions
    const propertyBookingsChannel = supabase
      .channel('property_bookings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `guest_id=eq.${userId}`
        },
        (payload) => {
          console.log('Property booking change:', payload);
          
          if (payload.eventType === 'INSERT') {
            setBookings(prev => [payload.new as RealtimeBooking, ...prev]);
            toast({
              title: "New Booking!",
              description: "You have a new property booking.",
            });
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev => 
              prev.map(booking => 
                booking.id === payload.new.id 
                  ? { ...booking, ...payload.new } 
                  : booking
              )
            );
            toast({
              title: "Booking Updated",
              description: `Booking status changed to ${payload.new.status}`,
            });
          } else if (payload.eventType === 'DELETE') {
            setBookings(prev => prev.filter(booking => booking.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    const restaurantBookingsChannel = supabase
      .channel('restaurant_bookings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'restaurant_bookings',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          console.log('Restaurant booking change:', payload);
          
          if (payload.eventType === 'INSERT') {
            setBookings(prev => [payload.new as RealtimeBooking, ...prev]);
            toast({
              title: "Restaurant Booking Confirmed!",
              description: "Your table has been reserved.",
            });
          } else if (payload.eventType === 'UPDATE') {
            setBookings(prev => 
              prev.map(booking => 
                booking.id === payload.new.id 
                  ? { ...booking, ...payload.new } 
                  : booking
              )
            );
          }
        }
      )
      .subscribe();

    // Cleanup subscriptions
    return () => {
      supabase.removeChannel(propertyBookingsChannel);
      supabase.removeChannel(restaurantBookingsChannel);
    };
  }, [userId, toast]);

  return { bookings, loading };
};