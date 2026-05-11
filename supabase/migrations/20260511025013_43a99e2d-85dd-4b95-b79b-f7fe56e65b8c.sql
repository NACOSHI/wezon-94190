
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='pricing_baselines' AND policyname='Public read pricing baselines') THEN
    CREATE POLICY "Public read pricing baselines" ON public.pricing_baselines FOR SELECT USING (true);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.pricing_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  host_id uuid,
  city text,
  property_type text,
  current_price numeric NOT NULL,
  baseline_mean numeric NOT NULL,
  baseline_stddev numeric NOT NULL,
  z_score numeric NOT NULL,
  severity text NOT NULL CHECK (severity IN ('info', 'warn', 'block')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'dismissed', 'resolved')),
  reviewer_id uuid,
  reviewer_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_pricing_alerts_property ON public.pricing_alerts(property_id);
CREATE INDEX IF NOT EXISTS idx_pricing_alerts_status ON public.pricing_alerts(status, severity);
ALTER TABLE public.pricing_alerts ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='pricing_alerts' AND policyname='Hosts view own pricing alerts') THEN
    CREATE POLICY "Hosts view own pricing alerts" ON public.pricing_alerts FOR SELECT USING (auth.uid() = host_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename='pricing_alerts' AND policyname='Admins manage all pricing alerts') THEN
    CREATE POLICY "Admins manage all pricing alerts" ON public.pricing_alerts FOR ALL
      USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

DROP TRIGGER IF EXISTS update_pricing_alerts_updated_at ON public.pricing_alerts;
CREATE TRIGGER update_pricing_alerts_updated_at
  BEFORE UPDATE ON public.pricing_alerts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.refresh_pricing_baselines()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE v_count integer;
BEGIN
  INSERT INTO public.pricing_baselines (city, property_type, currency, mean_price, stddev_price, median_price, sample_size, computed_at)
  SELECT
    COALESCE(NULLIF(split_part(location, ',', 1), ''), 'unknown'),
    COALESCE(property_type, 'unknown'),
    'XOF',
    AVG(price_per_night)::numeric(12,2),
    COALESCE(STDDEV_SAMP(price_per_night), 0)::numeric(12,2),
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY price_per_night)::numeric(12,2),
    COUNT(*),
    now()
  FROM public.properties
  WHERE price_per_night IS NOT NULL AND price_per_night > 0
  GROUP BY 1, 2
  HAVING COUNT(*) >= 3
  ON CONFLICT (city, property_type, currency) DO UPDATE SET
    mean_price = EXCLUDED.mean_price,
    stddev_price = EXCLUDED.stddev_price,
    median_price = EXCLUDED.median_price,
    sample_size = EXCLUDED.sample_size,
    computed_at = now();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;
