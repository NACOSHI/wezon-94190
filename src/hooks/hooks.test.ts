import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useDebounce } from '@/hooks/useDebounce';
import { useVerificationStatus } from '@/hooks/useVerificationStatus';

describe('useDebounce Hook', () => {
  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('test', 500));
    expect(result.current).toBe('test');
  });

  it('debounces value changes', async () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 500 } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'updated', delay: 500 });
    expect(result.current).toBe('initial'); // Still debounced

    await waitFor(() => {
      expect(result.current).toBe('updated');
    }, { timeout: 600 });
  });

  it('handles numeric values', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 1, delay: 100 } }
    );

    expect(result.current).toBe(1);

    rerender({ value: 2, delay: 100 });
    expect(typeof result.current).toBe('number');
  });

  it('handles object values', () => {
    const obj = { name: 'test' };
    const { result } = renderHook(() => useDebounce(obj, 100));
    expect(result.current).toEqual(obj);
  });
});

describe('useVerificationStatus Hook', () => {
  it('initializes without property ID', () => {
    const { result } = renderHook(() => useVerificationStatus());
    expect(result.current).toBeDefined();
  });

  it('accepts optional property ID', () => {
    const { result } = renderHook(() => useVerificationStatus('prop-123'));
    expect(result.current).toBeDefined();
  });

  it('returns verification status object', async () => {
    const { result } = renderHook(() => useVerificationStatus('prop-456'));
    
    await waitFor(() => {
      expect(typeof result.current).toBe('object');
    });
  });
});
