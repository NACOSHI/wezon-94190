import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface AgentLocation {
  id: string;
  agent_id: string;
  location_name: string;
  address: string;
  city: string;
  phone_number: string;
  email: string | null;
  is_active: boolean | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface PublicAgentLocation {
  id: string | null;
  agent_id: string | null;
  location_name: string | null;
  address: string | null;
  city: string | null;
  is_active: boolean | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string | null;
  updated_at: string | null;
}

// Hook for public agent location data (without sensitive contact info)
export const usePublicAgentLocations = (city?: string) => {
  return useQuery({
    queryKey: ['agent-locations-public', city],
    queryFn: async () => {
      let query = supabase
        .from('agent_locations')
        .select('*')
        .eq('is_active', true)
        .order('city');
      
      if (city) {
        query = query.ilike('city', `%${city}%`);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      return data as AgentLocation[];
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

// Hook for authenticated users to get agent contact info
export const useAgentContactInfo = (agentLocationId: string | null) => {
  return useQuery({
    queryKey: ['agent-contact-info', agentLocationId],
    queryFn: async () => {
      if (!agentLocationId) return null;
      
      const { data, error } = await supabase.rpc('get_agent_contact_info', {
        agent_location_id: agentLocationId
      });
      
      if (error) throw error;
      return data?.[0] || null;
    },
    enabled: !!agentLocationId,
  });
};

// Hook for fetching agents by city with debouncing support
export const useAgentLocationsByCity = (city: string) => {
  return useQuery({
    queryKey: ['agent-locations-by-city', city],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agent_locations')
        .select('*')
        .eq('is_active', true)
        .ilike('city', `%${city}%`)
        .order('location_name');
      
      if (error) throw error;
      return data as AgentLocation[];
    },
    enabled: city.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook for admin/agent management (full access to agent_locations table)
export const useAgentLocationsForAdmin = () => {
  return useQuery({
    queryKey: ['agent-locations-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agent_locations')
        .select('*')
        .order('city');
      
      if (error) throw error;
      return data as AgentLocation[];
    },
  });
};

// Get all unique cities with agent coverage
export const useAgentCities = () => {
  return useQuery({
    queryKey: ['agent-cities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agent_locations')
        .select('city')
        .eq('is_active', true);
      
      if (error) throw error;
      
      // Get unique cities
      const cities = [...new Set(data?.map(a => a.city).filter(Boolean))];
      return cities.sort();
    },
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });
};