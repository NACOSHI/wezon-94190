import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Hook for public agent location data (no sensitive info)
export const usePublicAgentLocations = () => {
  return useQuery({
    queryKey: ['agent-locations-public'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('agent_locations_public')
        .select('*')
        .order('location');
      
      if (error) throw error;
      return data;
    },
  });
};

// Hook for authenticated users to get agent contact info
export const useAgentContactInfo = (agentId: string | null) => {
  return useQuery({
    queryKey: ['agent-contact-info', agentId],
    queryFn: async () => {
      if (!agentId) return null;
      
      const { data, error } = await supabase.rpc('get_agent_contact_info', {
        agent_id: agentId
      });
      
      if (error) throw error;
      return data?.[0] || null;
    },
    enabled: !!agentId,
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
        .order('location');
      
      if (error) throw error;
      return data;
    },
  });
};