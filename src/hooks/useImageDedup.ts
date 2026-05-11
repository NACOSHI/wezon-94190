import { supabase } from '@/integrations/supabase/client';

export interface DedupResult {
  phash: string;
  duplicate: boolean;
  matches: Array<{ id: string; phash: string; property_id: string | null; uploader_id: string | null; image_url: string }>;
}

export async function checkImageDuplicate(params: {
  image_url: string;
  property_id?: string;
  uploader_id?: string;
}): Promise<DedupResult | null> {
  const { data, error } = await supabase.functions.invoke('image-dedup', { body: params });
  if (error) {
    console.warn('image-dedup failed', error);
    return null;
  }
  return data as DedupResult;
}
