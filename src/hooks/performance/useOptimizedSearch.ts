import { useEffect, useMemo, useCallback } from 'react';

// Simple debounce implementation
const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): T => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  }) as T;
};

export const useOptimizedSearch = (searchFn: (query: string) => void, delay: number = 300) => {
  const debouncedSearch = useMemo(
    () => debounce(searchFn, delay),
    [searchFn, delay]
  );

  useEffect(() => {
    return () => {
      // Cleanup handled by timeout clearing in debounce
    };
  }, [debouncedSearch]);

  return debouncedSearch;
};