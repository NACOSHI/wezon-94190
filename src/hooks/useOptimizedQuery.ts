import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface OptimizedQueryOptions {
  table: string;
  select?: string;
  filters?: Record<string, any>;
  pagination?: { page: number; pageSize: number };
  staleTime?: number;
  cacheTime?: number;
  prefetch?: boolean;
}

export function useOptimizedQuery({
  table,
  select = '*',
  filters = {},
  pagination,
  staleTime = 5 * 60 * 1000, // 5 minutes
  cacheTime = 10 * 60 * 1000, // 10 minutes
  prefetch = false
}: OptimizedQueryOptions) {
  const queryClient = useQueryClient();

  const queryKey = [table, select, filters, pagination];

  const queryFn = async () => {
    let query = supabase.from(table as any).select(select);

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          query = query.in(key, value);
        } else if (typeof value === 'string' && value.includes('%')) {
          query = query.ilike(key, value);
        } else {
          query = query.eq(key, value);
        }
      }
    });

    // Apply pagination
    if (pagination) {
      const { page, pageSize } = pagination;
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);
    }

    const { data, error, count } = await query;
    
    if (error) throw error;
    
    return { data, count };
  };

  // Prefetch next page if enabled
  if (prefetch && pagination) {
    const nextPage = pagination.page + 1;
    queryClient.prefetchQuery({
      queryKey: [table, select, filters, { ...pagination, page: nextPage }],
      queryFn: async () => {
        let query = supabase.from(table as any).select(select);
        
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            if (Array.isArray(value)) {
              query = query.in(key, value);
            } else if (typeof value === 'string' && value.includes('%')) {
              query = query.ilike(key, value);
            } else {
              query = query.eq(key, value);
            }
          }
        });

        const from = (nextPage - 1) * pagination.pageSize;
        const to = from + pagination.pageSize - 1;
        query = query.range(from, to);

        const { data, error } = await query;
        if (error) throw error;
        return { data, count: null };
      },
      staleTime: staleTime / 2
    });
  }

  return useQuery({
    queryKey,
    queryFn,
    staleTime,
    gcTime: cacheTime,
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });
}

export function useRealtimeSubscription(table: string, filters?: Record<string, any>) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`realtime:${table}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: table,
        filter: filters ? Object.entries(filters)
          .map(([key, value]) => `${key}=eq.${value}`)
          .join(',') : undefined
      }, () => {
        // Invalidate related queries when data changes
        queryClient.invalidateQueries({ queryKey: [table] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, filters, queryClient]);
}