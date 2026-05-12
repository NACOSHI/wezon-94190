import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Radio } from 'lucide-react';

export default function ChefLivestreams() {
  const [streams, setStreams] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from('chef_livestreams')
      .select('*')
      .or('is_live.eq.true,scheduled_at.gte.' + new Date().toISOString())
      .order('scheduled_at', { ascending: true })
      .limit(6)
      .then(({ data }) => setStreams(data || []));
  }, []);

  if (!streams.length) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Radio className="h-5 w-5 text-red-500" /> Chef livestreams
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {streams.map((s) => (
          <a key={s.id} href={s.stream_url} target="_blank" rel="noreferrer">
            <Card className="hover:shadow-md transition">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{s.title}</div>
                    <div className="text-xs text-muted-foreground capitalize">{s.platform}</div>
                  </div>
                  {s.is_live && <Badge variant="destructive" className="text-[10px]">LIVE</Badge>}
                </div>
                {s.scheduled_at && !s.is_live && (
                  <div className="text-xs text-muted-foreground mt-1">{new Date(s.scheduled_at).toLocaleString()}</div>
                )}
              </CardContent>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
