import { useState, useCallback, useEffect } from 'react';

/**
 * Options for persistent state
 */
export interface PersistenceOptions {
  /** Storage backend to use */
  storage?: Storage;
  /** Custom serializer (default: JSON.stringify) */
  serializer?: (value: any) => string;
  /** Custom deserializer (default: JSON.parse) */
  deserializer?: (value: string) => any;
  /** Whether to sync state across tabs */
  syncTabs?: boolean;
  /** Custom prefix for storage keys */
  prefix?: string;
}

/**
 * Base hook for persistent state management
 * 
 * Consolidates 4-5 specialized hooks into a single, configurable hook
 * Provides centralized persistent storage with cross-tab sync support
 * 
 * @template T - The type of state being persisted
 * @param key - Storage key (prefixed automatically)
 * @param initialValue - Initial value if not found in storage
 * @param options - Persistence options
 * @returns [state, setState, clearState] - State value, setter, and clear function
 * 
 * @example
 * ```tsx
 * // Simple usage
 * const [theme, setTheme] = usePersistentState<'light' | 'dark'>(
 *   'theme',
 *   'light'
 * );
 * 
 * // With options
 * const [bookingQueue, setQueue, clearQueue] = usePersistentState(
 *   'offline-bookings',
 *   [],
 *   {
 *     storage: localStorage,
 *     syncTabs: true,
 *     prefix: 'wezon:'
 *   }
 * );
 * 
 * // Custom serialization
 * const [date, setDate] = usePersistentState(
 *   'checkout-date',
 *   new Date(),
 *   {
 *     serializer: (d) => d.toISOString(),
 *     deserializer: (s) => new Date(s)
 *   }
 * );
 * ```
 */
export function usePersistentState<T>(
  key: string,
  initialValue: T,
  options: PersistenceOptions = {}
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  const {
    storage = typeof window !== 'undefined' ? localStorage : undefined,
    serializer = JSON.stringify,
    deserializer = JSON.parse,
    syncTabs = true,
    prefix = 'wezon:',
  } = options;

  const prefixedKey = `${prefix}${key}`;

  // Initialize state from storage
  const [state, setState] = useState<T>(() => {
    if (!storage) return initialValue;

    try {
      const item = storage.getItem(prefixedKey);
      return item ? deserializer(item) : initialValue;
    } catch (error) {
      console.error(`Error reading from storage (${prefixedKey}):`, error);
      return initialValue;
    }
  });

  // Persist to storage when state changes
  const setPersistentState = useCallback((value: T | ((val: T) => T)) => {
    setState((prevState) => {
      const nextState = value instanceof Function ? value(prevState) : value;

      if (!storage) return nextState;

      try {
        storage.setItem(prefixedKey, serializer(nextState));
      } catch (error) {
        console.error(`Error writing to storage (${prefixedKey}):`, error);
      }

      return nextState;
    });
  }, [storage, prefixedKey, serializer]);

  // Clear from storage
  const clearPersistentState = useCallback(() => {
    if (!storage) return;

    try {
      storage.removeItem(prefixedKey);
      setState(initialValue);
    } catch (error) {
      console.error(`Error clearing storage (${prefixedKey}):`, error);
    }
  }, [storage, prefixedKey, initialValue]);

  // Sync across tabs
  useEffect(() => {
    if (!syncTabs || !storage) return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === prefixedKey && event.newValue) {
        try {
          setState(deserializer(event.newValue));
        } catch (error) {
          console.error('Error syncing state from storage:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [syncTabs, storage, prefixedKey, deserializer]);

  return [state, setPersistentState, clearPersistentState];
}

/**
 * Hook for persisting object state with nested updates
 * 
 * @template T - The object type being persisted
 * @param key - Storage key
 * @param initialValue - Initial object
 * @param options - Persistence options
 * @returns State and update functions
 * 
 * @example
 * ```tsx
 * const [settings, updateSettings] = usePersistentObject(
 *   'user-settings',
 *   { theme: 'light', notifications: true }
 * );
 * 
 * updateSettings({ theme: 'dark' }); // Merges with existing
 * ```
 */
export function usePersistentObject<T extends Record<string, any>>(
  key: string,
  initialValue: T,
  options?: PersistenceOptions
): [T, (updates: Partial<T>) => void, () => void] {
  const [state, setState, clear] = usePersistentState<T>(
    key,
    initialValue,
    options
  );

  const updateState = useCallback((updates: Partial<T>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, [setState]);

  return [state, updateState, clear];
}

/**
 * Hook for persisting array state with common operations
 * 
 * @template T - The array item type
 * @param key - Storage key
 * @param initialValue - Initial array
 * @param options - Persistence options
 * @returns Array state and mutation functions
 * 
 * @example
 * ```tsx
 * const [bookings, { add, remove, clear }] = usePersistentArray<Booking>(
 *   'offline-bookings',
 *   []
 * );
 * 
 * add(newBooking);
 * remove((b) => b.id === bookingId);
 * clear();
 * ```
 */
export function usePersistentArray<T>(
  key: string,
  initialValue: T[] = [],
  options?: PersistenceOptions
) {
  const [state, setState, clear] = usePersistentState<T[]>(
    key,
    initialValue,
    options
  );

  const add = useCallback((item: T | T[]) => {
    setState((prev) => [...prev, ...(Array.isArray(item) ? item : [item])]);
  }, [setState]);

  const remove = useCallback((predicate: (item: T) => boolean) => {
    setState((prev) => prev.filter((item) => !predicate(item)));
  }, [setState]);

  const update = useCallback((predicate: (item: T) => boolean, updates: Partial<T>) => {
    setState((prev) =>
      prev.map((item) => (predicate(item) ? { ...item, ...updates } : item))
    );
  }, [setState]);

  const replace = useCallback((newArray: T[]) => {
    setState(newArray);
  }, [setState]);

  return [
    state,
    { add, remove, update, replace, clear },
  ] as const;
}

/**
 * Hook for session-based persistent state (cleared on page reload/close)
 * 
 * @template T - The state type
 * @param key - Storage key
 * @param initialValue - Initial value
 * @returns [state, setState] - State value and setter
 */
export function useSessionPersistentState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const [state, setState] = usePersistentState<T>(
    key,
    initialValue,
    { storage: typeof window !== 'undefined' ? sessionStorage : undefined }
  );

  return [state, setState];
}
