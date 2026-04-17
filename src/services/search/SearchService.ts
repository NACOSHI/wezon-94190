/**
 * SearchService — abstraction for search backend.
 * Currently: Postgres ilike queries through Supabase.
 * Future: swap implementation to Meilisearch/Algolia without touching callers.
 * The DB-side `search_outbox` table queues changes for an external indexer.
 */
import { supabase } from '@/integrations/supabase/client';

export interface PropertyHit {
  id: string;
  title: string;
  location: string;
  price_per_night: number;
  images: string[] | null;
}

export interface SearchOptions {
  limit?: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface SearchProvider {
  searchProperties(query: string, opts?: SearchOptions): Promise<PropertyHit[]>;
}

class PostgresSearchProvider implements SearchProvider {
  async searchProperties(query: string, opts: SearchOptions = {}): Promise<PropertyHit[]> {
    let q = supabase
      .from('properties')
      .select('id,title,location,price_per_night,images')
      .eq('is_active', true)
      .limit(opts.limit ?? 20);

    if (query.trim()) {
      q = q.or(`title.ilike.%${query}%,location.ilike.%${query}%`);
    }
    if (opts.minPrice != null) q = q.gte('price_per_night', opts.minPrice);
    if (opts.maxPrice != null) q = q.lte('price_per_night', opts.maxPrice);

    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as PropertyHit[];
  }
}

let provider: SearchProvider = new PostgresSearchProvider();
export const setSearchProvider = (p: SearchProvider) => { provider = p; };
export const SearchService = {
  searchProperties: (q: string, o?: SearchOptions) => provider.searchProperties(q, o),
};
