import React, { useEffect, useState } from 'react';
import { LiteLayout } from './LiteLayout';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, MapPin } from 'lucide-react';

interface Item {
  id: string;
  title: string;
  subtitle?: string | null;
  price?: number | null;
  currency?: string;
}

interface LiteListProps {
  title: string;
  table: string;
  titleField: string;
  subtitleField?: string;
  priceField?: string;
  emptyText: string;
  ctaLabel?: string;
  onBook?: (item: Item) => void;
}

export const LiteList: React.FC<LiteListProps> = ({
  title,
  table,
  titleField,
  subtitleField,
  priceField,
  emptyText,
  ctaLabel = 'Réserver',
  onBook,
}) => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const fields = ['id', titleField, subtitleField, priceField].filter(Boolean).join(',');
        const { data, error } = await (supabase as any)
          .from(table)
          .select(fields)
          .limit(20);
        if (error) throw error;
        if (!mounted) return;
        setItems(
          (data || []).map((r: any) => ({
            id: r.id,
            title: r[titleField] ?? 'Sans titre',
            subtitle: subtitleField ? r[subtitleField] : null,
            price: priceField ? r[priceField] : null,
            currency: 'FCFA',
          }))
        );
      } catch (e: any) {
        if (mounted) setError(e.message || 'Erreur de chargement');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [table, titleField, subtitleField, priceField]);

  return (
    <LiteLayout title={title}>
      {loading && (
        <div className="flex items-center justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Chargement…
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {!loading && !error && items.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-10">{emptyText}</p>
      )}
      <ul className="space-y-2">
        {items.map((it) => (
          <li
            key={it.id}
            className="rounded-xl border border-border bg-card p-3 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{it.title}</p>
              {it.subtitle && (
                <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3" /> {it.subtitle}
                </p>
              )}
              {it.price != null && (
                <p className="text-xs mt-0.5">
                  <span className="font-semibold text-primary">{it.price.toLocaleString()}</span>{' '}
                  <span className="text-muted-foreground">{it.currency}</span>
                </p>
              )}
            </div>
            <button
              onClick={() => onBook?.(it)}
              className="text-xs px-3 py-1.5 rounded-full bg-primary text-primary-foreground font-medium shrink-0"
            >
              {ctaLabel}
            </button>
          </li>
        ))}
      </ul>
    </LiteLayout>
  );
};
