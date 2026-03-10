import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface GuestActivity {
  id: string;
  guest_id: string | null;
  guest_country: string | null;
  guest_city: string | null;
  guest_latitude: number | null;
  guest_longitude: number | null;
  target_country: string;
  target_city: string;
  target_latitude: number | null;
  target_longitude: number | null;
  service_type: string;
  booking_intent: string | null;
  created_at: string;
}

export interface GuestActivitySummary {
  country: string;
  city: string;
  count: number;
  services: string[];
  latitude: number | null;
  longitude: number | null;
}

// Fetch all guest activity for map visualization
export const useGuestActivityData = () => {
  return useQuery({
    queryKey: ['guest-activity-map'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guest_activity_map')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      return data as GuestActivity[];
    },
    staleTime: 2 * 60 * 1000,
  });
};

// Aggregate guest activity by target city
export const useGuestActivitySummary = () => {
  return useQuery({
    queryKey: ['guest-activity-summary'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guest_activity_map')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1000);

      if (error) throw error;

      const cityMap = new Map<string, GuestActivitySummary>();

      (data || []).forEach((item: any) => {
        const key = `${item.target_country}-${item.target_city}`;
        const existing = cityMap.get(key);
        if (existing) {
          existing.count++;
          if (!existing.services.includes(item.service_type)) {
            existing.services.push(item.service_type);
          }
        } else {
          cityMap.set(key, {
            country: item.target_country,
            city: item.target_city,
            count: 1,
            services: [item.service_type],
            latitude: item.target_latitude,
            longitude: item.target_longitude,
          });
        }
      });

      return Array.from(cityMap.values()).sort((a, b) => b.count - a.count);
    },
    staleTime: 2 * 60 * 1000,
  });
};

// Aggregate by guest origin (where guests are from)
export const useGuestOriginSummary = () => {
  return useQuery({
    queryKey: ['guest-origin-summary'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guest_activity_map')
        .select('*')
        .not('guest_country', 'is', null)
        .order('created_at', { ascending: false })
        .limit(1000);

      if (error) throw error;

      const originMap = new Map<string, GuestActivitySummary>();

      (data || []).forEach((item: any) => {
        if (!item.guest_country) return;
        const key = `${item.guest_country}-${item.guest_city || 'Unknown'}`;
        const existing = originMap.get(key);
        if (existing) {
          existing.count++;
          if (!existing.services.includes(item.service_type)) {
            existing.services.push(item.service_type);
          }
        } else {
          originMap.set(key, {
            country: item.guest_country,
            city: item.guest_city || 'Unknown',
            count: 1,
            services: [item.service_type],
            latitude: item.guest_latitude,
            longitude: item.guest_longitude,
          });
        }
      });

      return Array.from(originMap.values()).sort((a, b) => b.count - a.count);
    },
    staleTime: 2 * 60 * 1000,
  });
};

// Track guest activity/search intent
export const useTrackGuestActivity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (activity: {
      guest_country?: string;
      guest_city?: string;
      guest_latitude?: number;
      guest_longitude?: number;
      target_country: string;
      target_city: string;
      target_latitude?: number;
      target_longitude?: number;
      service_type: string;
      booking_intent?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase.from('guest_activity_map').insert({
        guest_id: user?.id || null,
        ...activity,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guest-activity-map'] });
      queryClient.invalidateQueries({ queryKey: ['guest-activity-summary'] });
      queryClient.invalidateQueries({ queryKey: ['guest-origin-summary'] });
    },
  });
};

// Auto-detect guest location using browser geolocation API
export const useGuestGeolocation = () => {
  const getLocation = (): Promise<{ latitude: number; longitude: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => resolve(null),
        { timeout: 5000, enableHighAccuracy: false }
      );
    });
  };

  return { getLocation };
};
