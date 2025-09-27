import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface UserPresence {
  user_id: string;
  online_at: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  location?: string;
  activity?: string;
}

export const useUserPresence = (userId: string | null, roomId: string = 'main') => {
  const [onlineUsers, setOnlineUsers] = useState<UserPresence[]>([]);
  const [userCount, setUserCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase.channel(`presence-${roomId}`);

    // Track current user presence
    const userStatus: UserPresence = {
      user_id: userId,
      online_at: new Date().toISOString(),
      status: 'online',
      location: window.location.pathname,
      activity: 'browsing'
    };

    channel
      .on('presence', { event: 'sync' }, () => {
        const newState = channel.presenceState();
        console.log('Presence sync:', newState);
        
        const users = Object.values(newState).flat().filter(Boolean) as unknown as UserPresence[];
        setOnlineUsers(users);
        setUserCount(users.length);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('User joined:', key, newPresences);
        const validPresences = newPresences.filter(p => p && typeof p === 'object') as unknown as UserPresence[];
        setOnlineUsers(prev => [...prev, ...validPresences]);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('User left:', key, leftPresences);
        setOnlineUsers(prev => 
          prev.filter(user => 
            !leftPresences.some((leftUser: any) => leftUser.user_id === user.user_id)
          )
        );
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track(userStatus);
        }
      });

    // Update presence periodically
    const presenceInterval = setInterval(async () => {
      await channel.track({
        ...userStatus,
        online_at: new Date().toISOString(),
        location: window.location.pathname
      });
    }, 30000); // Update every 30 seconds

    // Handle page visibility changes
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        await channel.track({
          ...userStatus,
          status: 'away',
          online_at: new Date().toISOString()
        });
      } else {
        await channel.track({
          ...userStatus,
          status: 'online',
          online_at: new Date().toISOString()
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Handle page unload
    const handleBeforeUnload = () => {
      channel.untrack();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(presenceInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      supabase.removeChannel(channel);
    };
  }, [userId, roomId]);

  return { onlineUsers, userCount };
};