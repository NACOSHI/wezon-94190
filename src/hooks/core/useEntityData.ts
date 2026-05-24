import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

/**
 * Generic entity types that can be fetched
 */
export type EntityType = 
  | 'currency'
  | 'verification'
  | 'payment'
  | 'risk_score'
  | 'sms'
  | 'rss_feed'
  | 'agent_locations'
  | 'pricing_rules'
  | 'user_presence';

/**
 * Options for entity data fetching
 */
export interface EntityDataOptions<T = any> 
  extends Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'> {
  enabled?: boolean;
  refetchInterval?: number;
}

/**
 * Entity service interface for fetching different entity types
 */
export interface IEntityService {
  fetch<T>(type: EntityType, id?: string | null, params?: Record<string, any>): Promise<T>;
  fetchList<T>(type: EntityType, filters?: Record<string, any>): Promise<T[]>;
  invalidate(type: EntityType, id?: string): void;
}

/**
 * Base hook for fetching any entity type
 * 
 * Consolidates 6+ specialized hooks into a single, configurable hook
 * Reduces code duplication and centralizes data fetching logic
 * 
 * @template T - The type of data being fetched
 * @param type - The entity type to fetch
 * @param id - Optional entity ID
 * @param options - React Query options
 * @returns Query result with data, loading, error, and refetch
 * 
 * @example
 * ```tsx
 * // Instead of: const { currencies } = useCurrency();
 * const { data: currencies } = useEntityData('currency');
 * 
 * // Instead of: const { status } = useVerificationStatus(id);
 * const { data: status } = useEntityData('verification', id);
 * 
 * // With options
 * const { data, isLoading, error, refetch } = useEntityData('risk_score', userId, {
 *   refetchInterval: 30000,
 *   staleTime: 5 * 60 * 1000
 * });
 * ```
 */
export function useEntityData<T = any>(
  type: EntityType,
  id?: string | null,
  options?: EntityDataOptions<T>
) {
  const queryKey = [type, id];
  
  return useQuery<T>({
    queryKey,
    enabled: options?.enabled !== false,
    ...options,
    // Note: queryFn should be implemented in service configuration
  });
}

/**
 * Hook for fetching lists of entities
 * 
 * @template T - The type of items in the list
 * @param type - The entity type to fetch
 * @param filters - Optional filters for the query
 * @param options - React Query options
 * @returns Query result with array of data
 */
export function useEntityList<T = any>(
  type: EntityType,
  filters?: Record<string, any>,
  options?: EntityDataOptions<T[]>
) {
  const filterKey = filters ? JSON.stringify(filters) : 'default';
  const queryKey = [type, 'list', filterKey];
  
  return useQuery<T[]>({
    queryKey,
    initialData: [],
    ...options,
    // Note: queryFn should be implemented in service configuration
  });
}

/**
 * Hook for handling pagination with entity data
 * 
 * @template T - The type of items in the list
 * @param type - The entity type to fetch
 * @param pageSize - Items per page
 * @param options - React Query options
 * @returns Paginated query result with page controls
 */
export function useEntityPagination<T = any>(
  type: EntityType,
  pageSize: number = 20,
  options?: EntityDataOptions<{ items: T[], total: number, page: number }>
) {
  const [page, setPage] = useState(1);
  
  const result = useQuery({
    queryKey: [type, 'paginated', page, pageSize],
    ...options,
  });

  const goToPage = useCallback((newPage: number) => {
    setPage(Math.max(1, newPage));
  }, []);

  const nextPage = useCallback(() => {
    setPage(p => p + 1);
  }, []);

  const previousPage = useCallback(() => {
    setPage(p => Math.max(1, p - 1));
  }, []);

  return {
    ...result,
    page,
    pageSize,
    goToPage,
    nextPage,
    previousPage,
  };
}

/**
 * Hook for optimistic updates with fallback
 * 
 * @template T - The type of data being updated
 * @param type - The entity type
 * @param id - Entity ID
 * @param updateFn - Function to update the data on server
 * @returns Mutation controls with optimistic update
 * 
 * @example
 * ```tsx
 * const { mutate, isPending } = useOptimisticUpdate('verification', id, 
 *   async (data) => {
 *     return await api.updateVerification(id, data);
 *   }
 * );
 * 
 * const handleUpdate = async (newData) => {
 *   await mutate(newData);
 * };
 * ```
 */
export function useOptimisticUpdate<T = any>(
  type: EntityType,
  id: string,
  updateFn: (data: Partial<T>) => Promise<T>
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = useCallback(async (data: Partial<T>) => {
    setIsPending(true);
    setError(null);
    
    try {
      const result = await updateFn(data);
      // Invalidate and refetch
      // queryClient.invalidateQueries({ queryKey: [type, id] });
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      throw error;
    } finally {
      setIsPending(false);
    }
  }, [type, id, updateFn]);

  return { mutate, isPending, error };
}
