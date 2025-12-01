import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AirportTransfer {
  id: string;
  booking_id: string | null;
  guest_id: string;
  host_id: string | null;
  flight_number: string;
  airline: string | null;
  arrival_date: string;
  arrival_time: string;
  terminal: string | null;
  airport_code: string;
  pickup_address: string;
  dropoff_address: string;
  status: 'pending' | 'confirmed' | 'driver_assigned' | 'en_route' | 'arrived' | 'completed' | 'cancelled';
  driver_name: string | null;
  driver_phone: string | null;
  vehicle_type: string | null;
  vehicle_plate: string | null;
  price: number | null;
  currency: string;
  is_paid: boolean;
  passengers: number;
  luggage_count: number;
  special_requests: string | null;
  driver_latitude: number | null;
  driver_longitude: number | null;
  estimated_arrival_minutes: number | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTransferData {
  flight_number: string;
  airline?: string;
  arrival_date: string;
  arrival_time: string;
  terminal?: string;
  airport_code: string;
  pickup_address: string;
  dropoff_address: string;
  passengers: number;
  luggage_count: number;
  special_requests?: string;
  booking_id?: string;
  host_id?: string;
}

const WEST_AFRICAN_AIRPORTS = [
  { code: 'LFW', name: 'Lomé-Tokoin', city: 'Lomé', country: 'Togo' },
  { code: 'COO', name: 'Cadjehoun', city: 'Cotonou', country: 'Bénin' },
  { code: 'OUA', name: 'Ouagadougou', city: 'Ouagadougou', country: 'Burkina Faso' },
  { code: 'ACC', name: 'Kotoka International', city: 'Accra', country: 'Ghana' },
  { code: 'ABJ', name: 'Félix-Houphouët-Boigny', city: 'Abidjan', country: "Côte d'Ivoire" },
  { code: 'DSS', name: 'Blaise Diagne International', city: 'Dakar', country: 'Sénégal' },
];

export const useAirportTransfers = (userId: string | null, role: 'guest' | 'host' = 'guest') => {
  const [transfers, setTransfers] = useState<AirportTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchTransfers = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const query = supabase
        .from('airport_transfers')
        .select('*')
        .order('arrival_date', { ascending: true });

      if (role === 'guest') {
        query.eq('guest_id', userId);
      } else {
        query.eq('host_id', userId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTransfers((data || []) as AirportTransfer[]);
    } catch (error) {
      console.error('Error fetching transfers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load airport transfers',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();

    if (!userId) return;

    // Realtime subscription
    const channel = supabase
      .channel('airport-transfers')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'airport_transfers',
          filter: role === 'guest' ? `guest_id=eq.${userId}` : `host_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTransfers(prev => [...prev, payload.new as AirportTransfer]);
            toast({
              title: 'New Transfer',
              description: 'A new airport transfer has been added',
            });
          } else if (payload.eventType === 'UPDATE') {
            setTransfers(prev =>
              prev.map(t => t.id === payload.new.id ? payload.new as AirportTransfer : t)
            );
            const newStatus = (payload.new as AirportTransfer).status;
            if (newStatus === 'driver_assigned' || newStatus === 'en_route') {
              toast({
                title: 'Transfer Update',
                description: `Your driver is ${newStatus === 'en_route' ? 'on the way' : 'assigned'}!`,
              });
            }
          } else if (payload.eventType === 'DELETE') {
            setTransfers(prev => prev.filter(t => t.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, role, toast]);

  const createTransfer = async (data: CreateTransferData): Promise<boolean> => {
    if (!userId) return false;

    try {
      // Calculate price based on airport and distance
      const basePrice = 15000; // Base price in XOF
      const priceMultiplier = data.airport_code === 'ACC' || data.airport_code === 'ABJ' ? 1.5 : 1;
      const price = Math.round(basePrice * priceMultiplier * (1 + (data.passengers - 1) * 0.2));

      const { error } = await supabase.from('airport_transfers').insert({
        ...data,
        guest_id: userId,
        price,
        status: 'pending',
      });

      if (error) throw error;

      toast({
        title: 'Transfer Booked',
        description: 'Your airport pickup has been scheduled',
      });
      return true;
    } catch (error) {
      console.error('Error creating transfer:', error);
      toast({
        title: 'Error',
        description: 'Failed to book transfer',
        variant: 'destructive',
      });
      return false;
    }
  };

  const updateTransferStatus = async (
    transferId: string,
    status: AirportTransfer['status'],
    driverInfo?: {
      driver_name?: string;
      driver_phone?: string;
      vehicle_type?: string;
      vehicle_plate?: string;
    }
  ): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('airport_transfers')
        .update({ status, ...driverInfo })
        .eq('id', transferId);

      if (error) throw error;

      toast({
        title: 'Updated',
        description: 'Transfer status updated',
      });
      return true;
    } catch (error) {
      console.error('Error updating transfer:', error);
      toast({
        title: 'Error',
        description: 'Failed to update transfer',
        variant: 'destructive',
      });
      return false;
    }
  };

  const cancelTransfer = async (transferId: string): Promise<boolean> => {
    return updateTransferStatus(transferId, 'cancelled');
  };

  return {
    transfers,
    loading,
    airports: WEST_AFRICAN_AIRPORTS,
    createTransfer,
    updateTransferStatus,
    cancelTransfer,
    refetch: fetchTransfers,
  };
};
