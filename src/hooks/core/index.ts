/**
 * Core hooks for common patterns
 * 
 * These hooks provide a foundation for data fetching, real-time subscriptions,
 * and persistent state management across the application.
 * 
 * Usage:
 * ```tsx
 * import { 
 *   useEntityData,
 *   useRealtimeTopic,
 *   usePersistentState 
 * } from '@/hooks/core';
 * ```
 */

export { 
  useEntityData,
  useEntityList,
  useEntityPagination,
  useOptimisticUpdate,
  type EntityType,
  type EntityDataOptions,
  type IEntityService,
} from './useEntityData';

export {
  useRealtimeTopic,
  useRealtimeMultiEvent,
  usePresence,
  type RealtimeData,
  type RealtimeOptions,
} from './useRealtimeTopic';

export {
  usePersistentState,
  usePersistentObject,
  usePersistentArray,
  useSessionPersistentState,
  type PersistenceOptions,
} from './usePersistentState';
