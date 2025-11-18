import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Hook for public agent location data
export const usePublicAgentLocations = () => {
  return useQuery({
    queryKey: ['agent-locations-public'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agent_locations')
        .select('*')
        .eq('is_active', true)
        .order('city');
      
      if (error) throw error;
      return data;
    },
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
      return data;
    },
  });
};