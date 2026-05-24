import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Generic real-time subscription result
 */
export interface RealtimeData<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  isConnected: boolean;
}

/**
 * Options for real-time subscriptions
 */
export interface RealtimeOptions {
  enabled?: boolean;
  onInsert?: (data: any) => void;
  onUpdate?: (data: any) => void;
  onDelete?: (data: any) => void;
  onError?: (error: Error) => void;
}

/**
 * Base hook for Supabase real-time subscriptions
 * 
 * Consolidates 5+ specialized hooks into a single, configurable hook
 * Reduces boilerplate and centralizes subscription logic
 * 
 * @template T - The type of real-time data
 * @param channel - Channel name to subscribe to
 * @param event - Event type ('*', 'INSERT', 'UPDATE', 'DELETE')
 * @param options - Subscription options
 * @returns Real-time data with connection status
 * 
 * @example
 * ```tsx
 * // Basic usage
 * const { data: bookings, isConnected } = useRealtimeTopic<Booking>(
 *   'bookings:*',
 *   'INSERT',
 *   { enabled: userId !== null }
 * );
 * 
 * // With callbacks
 * const { data: messages } = useRealtimeTopic<Message>(
 *   'chat:room:123',
 *   '*',
 *   {
 *     onInsert: (msg) => console.log('New message:', msg),
 *     onUpdate: (msg) => console.log('Message updated:', msg),
 *     onError: (err) => console.error('Subscription error:', err)
 *   }
 * );
 * ```
 */
export function useRealtimeTopic<T = any>(
  channel: string,
  event: '*' | 'INSERT' | 'UPDATE' | 'DELETE' = '*',
  options: RealtimeOptions = {}
): RealtimeData<T> {
  const {
    enabled = true,
    onInsert,
    onUpdate,
    onDelete,
    onError,
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const channelRef = useRef<RealtimeChannel | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    const subscribe = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Create or reuse channel
        channelRef.current = supabase.channel(channel);

        // Subscribe to events
        const subscription = (channelRef.current as any)
          .on('postgres_changes', { event, schema: 'public' }, (payload: any) => {
            if (!isMounted) return;

            const newData = payload.new as T;
            setData(newData);

            // Trigger appropriate callback
            if (payload.eventType === 'INSERT' && onInsert) {
              onInsert(newData);
            } else if (payload.eventType === 'UPDATE' && onUpdate) {
              onUpdate(newData);
            } else if (payload.eventType === 'DELETE' && onDelete) {
              onDelete(newData);
            }
          })
          .on('system', { event: 'join' }, () => {
            if (isMounted) setIsConnected(true);
          })
          .on('system', { event: 'leave' }, () => {
            if (isMounted) setIsConnected(false);
          });

        subscription.subscribe((status: string) => {
          if (isMounted) {
            setIsConnected(status === 'SUBSCRIBED');
            setIsLoading(false);
          }
        });
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Subscription failed');
        if (isMounted) {
          setError(error);
          setIsLoading(false);
          if (onError) onError(error);
        }
      }
    };

    subscribe();

    return () => {
      isMounted = false;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [channel, event, enabled, onInsert, onUpdate, onDelete, onError]);

  return { data, isLoading, error, isConnected };
}

/**
 * Hook for subscribing to multiple events on a channel
 * 
 * @template T - The type of real-time data
 * @param channel - Channel name
 * @param handlers - Event handlers for different event types
 * @returns Real-time data with connection status
 */
export function useRealtimeMultiEvent<T = any>(
  channel: string,
  handlers: Partial<Record<'INSERT' | 'UPDATE' | 'DELETE', (data: T) => void>> = {}
): RealtimeData<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const subscribe = async () => {
      try {
        setIsLoading(true);

        const subscription = (supabase.channel(channel) as any)
          .on('postgres_changes', { event: '*', schema: 'public' }, (payload: any) => {
            if (!isMounted) return;

            const newData = payload.new as T;
            setData(newData);

            const handler = handlers[payload.eventType as keyof typeof handlers];
            if (handler) {
              handler(newData);
            }
          })
          .on('system', { event: 'join' }, () => {
            if (isMounted) setIsConnected(true);
          })
          .on('system', { event: 'leave' }, () => {
            if (isMounted) setIsConnected(false);
          });

        subscription.subscribe((status: string) => {
          if (isMounted) {
            setIsConnected(status === 'SUBSCRIBED');
            setIsLoading(false);
          }
        });
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Subscription failed');
        if (isMounted) {
          setError(error);
          setIsLoading(false);
        }
      }
    };

    subscribe();

    return () => {
      isMounted = false;
    };
  }, [channel, handlers]);

  return { data, isLoading, error, isConnected };
}

/**
 * Hook for presence tracking (user status, online/offline, etc)
 * 
 * @param userId - User ID for tracking
 * @param channel - Presence channel name
 * @returns Presence data with user list and connection status
 */
export function usePresence(userId: string, channel: string) {
  const [presence, setPresence] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const updatePresence = useCallback(async (status: Record<string, any>) => {
    try {
      await supabase.channel(channel).track({
        user_id: userId,
        ...status,
        updated_at: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Failed to update presence:', err);
    }
  }, [userId, channel]);

  useEffect(() => {
    const subscription = supabase.channel(channel)
      .on('presence', { event: 'sync' }, () => {
        const state = subscription.presenceState();
        setPresence(Object.values(state).flat());
      })
      .on('presence', { event: 'join' }, () => {
        setIsConnected(true);
      })
      .on('presence', { event: 'leave' }, () => {
        setIsConnected(false);
      });

    subscription.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        setIsConnected(true);
        await updatePresence({ online: true });
      }
    });

    return () => {
      updatePresence({ online: false });
      supabase.removeChannel(subscription);
    };
  }, [channel, updatePresence]);

  return { presence, isConnected, updatePresence };
}
