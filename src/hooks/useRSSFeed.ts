import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface FeedItem {
  title: string;
  link: string;
  description: string;
  pubDate: string;
  source: string;
  imageUrl?: string;
}

interface UseRSSFeedOptions {
  feeds?: string[];
  limit?: number;
  autoRefresh?: boolean;
  refreshInterval?: number; // in milliseconds
}

export function useRSSFeed(options: UseRSSFeedOptions = {}) {
  const {
    feeds,
    limit = 15,
    autoRefresh = false,
    refreshInterval = 5 * 60 * 1000, // 5 minutes
  } = options;

  const [items, setItems] = useState<FeedItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const fetchFeed = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('fetch-rss-feed', {
        body: { feeds, limit },
      });

      if (fnError) throw fnError;

      if (data?.success) {
        setItems(data.items);
        setLastFetched(new Date(data.fetchedAt));
      } else {
        throw new Error(data?.error || 'Failed to fetch RSS feed');
      }
    } catch (err) {
      console.error('RSS Feed error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load news feed');
    } finally {
      setIsLoading(false);
    }
  }, [feeds, limit]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(fetchFeed, refreshInterval);
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchFeed]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return '';
    }
  };

  return {
    items,
    isLoading,
    error,
    lastFetched,
    refresh: fetchFeed,
    formatDate,
  };
}
