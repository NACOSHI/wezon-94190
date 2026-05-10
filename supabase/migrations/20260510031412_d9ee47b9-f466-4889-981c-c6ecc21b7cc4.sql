
-- ============ FRAUD & RISK ============
CREATE TABLE public.risk_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  event_type text NOT NULL,
  event_category text NOT NULL,
  risk_score integer NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  decision text NOT NULL DEFAULT 'allow' CHECK (decision IN ('allow','challenge','review','block')),
  features jsonb NOT NULL DEFAULT '{}',
  ip_address text,
  device_fingerprint text,
  resource_type text,
  resource_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_risk_signals_user ON public.risk_signals(user_id, created_at DESC);
CREATE INDEX idx_risk_signals_score ON public.risk_signals(risk_score DESC, created_at DESC);
ALTER TABLE public.risk_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own risk signals" ON public.risk_signals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins view all risk signals" ON public.risk_signals FOR SELECT USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Authenticated insert risk signals" ON public.risk_signals FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Extend known_devices
ALTER TABLE public.known_devices
  ADD COLUMN IF NOT EXISTS entropy_score integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS suspected_vpn boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS suspected_emulator boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS canvas_hash text,
  ADD COLUMN IF NOT EXISTS audio_hash text,
  ADD COLUMN IF NOT EXISTS webgl_vendor text,
  ADD COLUMN IF NOT EXISTS asn text,
  ADD COLUMN IF NOT EXISTS country text;

CREATE TABLE public.image_hashes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid,
  uploader_id uuid,
  image_url text NOT NULL,
  phash text NOT NULL,
  width integer,
  height integer,
  bytes integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_image_hashes_phash ON public.image_hashes(phash);
CREATE INDEX idx_image_hashes_property ON public.image_hashes(property_id);
ALTER TABLE public.image_hashes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read image hashes" ON public.image_hashes FOR SELECT USING (true);
CREATE POLICY "Uploader inserts hash" ON public.image_hashes FOR INSERT WITH CHECK (auth.uid() = uploader_id);
CREATE POLICY "Admins manage hashes" ON public.image_hashes FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.pricing_baselines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  property_type text NOT NULL,
  median_price numeric NOT NULL,
  std_dev numeric NOT NULL DEFAULT 0,
  sample_size integer NOT NULL DEFAULT 0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(city, property_type)
);
ALTER TABLE public.pricing_baselines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read baselines" ON public.pricing_baselines FOR SELECT USING (true);
CREATE POLICY "Admins manage baselines" ON public.pricing_baselines FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.velocity_counters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_key text NOT NULL,
  actor_type text NOT NULL CHECK (actor_type IN ('user','ip','device','email')),
  counter_type text NOT NULL,
  count integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  UNIQUE(actor_key, actor_type, counter_type, window_start)
);
CREATE INDEX idx_velocity_lookup ON public.velocity_counters(actor_key, actor_type, counter_type, expires_at);
ALTER TABLE public.velocity_counters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read velocity" ON public.velocity_counters FOR SELECT USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.payout_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid NOT NULL,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'XOF',
  risk_score integer NOT NULL,
  reasons jsonb NOT NULL DEFAULT '[]',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','escalated')),
  reviewer_id uuid,
  reviewer_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE INDEX idx_payout_reviews_status ON public.payout_reviews(status, created_at DESC);
ALTER TABLE public.payout_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hosts view own payout reviews" ON public.payout_reviews FOR SELECT USING (auth.uid() = host_id);
CREATE POLICY "Admins manage payout reviews" ON public.payout_reviews FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.fraud_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  category text NOT NULL,
  threshold integer NOT NULL DEFAULT 50,
  action text NOT NULL DEFAULT 'review' CHECK (action IN ('allow','challenge','review','block')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.fraud_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage fraud rules" ON public.fraud_rules FOR ALL USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Authenticated read active rules" ON public.fraud_rules FOR SELECT USING (is_active = true AND auth.uid() IS NOT NULL);

INSERT INTO public.fraud_rules (name, description, category, threshold, action) VALUES
('high_velocity_signup', '>5 signups from same IP in 1h', 'velocity', 70, 'block'),
('rapid_booking_burst', '>3 bookings/min same user', 'velocity', 80, 'review'),
('price_outlier_3sigma', 'Listing price >3σ from city baseline', 'pricing', 75, 'review'),
('duplicate_listing_image', 'Image pHash matches existing listing', 'duplicate', 90, 'review'),
('new_device_high_value_payout', 'Payout >500k from device <7d old', 'payout', 85, 'review'),
('vpn_or_emulator_signup', 'Signup from suspected VPN/emulator', 'identity', 60, 'challenge'),
('failed_kyc_then_booking', 'Booking attempt after KYC rejection', 'identity', 95, 'block');

-- ============ IDENTITY (KYC) ============
ALTER TABLE public.id_verifications
  ADD COLUMN IF NOT EXISTS mrz_data jsonb,
  ADD COLUMN IF NOT EXISTS ocr_confidence numeric,
  ADD COLUMN IF NOT EXISTS face_match_score numeric,
  ADD COLUMN IF NOT EXISTS liveness_score numeric,
  ADD COLUMN IF NOT EXISTS selfie_path text,
  ADD COLUMN IF NOT EXISTS document_back_path text,
  ADD COLUMN IF NOT EXISTS auto_decision text;

CREATE TABLE public.kyc_review_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_id uuid NOT NULL,
  user_id uuid NOT NULL,
  reason text NOT NULL,
  priority integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  reviewer_id uuid,
  reviewer_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
ALTER TABLE public.kyc_review_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own kyc queue" ON public.kyc_review_queue FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage kyc queue" ON public.kyc_review_queue FOR ALL USING (has_role(auth.uid(),'admin'));

INSERT INTO storage.buckets (id, name, public) VALUES ('identity-documents','identity-documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Users upload own id docs" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id='identity-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users read own id docs" ON storage.objects FOR SELECT
  USING (bucket_id='identity-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Admins read all id docs" ON storage.objects FOR SELECT
  USING (bucket_id='identity-documents' AND has_role(auth.uid(),'admin'));

-- ============ SAFETY ============
CREATE TABLE public.embassy_directory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_country text NOT NULL,
  source_country text NOT NULL,
  embassy_name text NOT NULL,
  city text NOT NULL,
  address text,
  phone_number text NOT NULL,
  emergency_phone text,
  email text,
  website text,
  latitude numeric,
  longitude numeric,
  hours text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_embassy_lookup ON public.embassy_directory(host_country, source_country);
ALTER TABLE public.embassy_directory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read embassies" ON public.embassy_directory FOR SELECT USING (true);
CREATE POLICY "Admins manage embassies" ON public.embassy_directory FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.trip_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  share_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16),'hex'),
  recipients jsonb NOT NULL DEFAULT '[]',
  current_latitude numeric,
  current_longitude numeric,
  last_update_at timestamptz,
  destination_label text,
  expires_at timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_trip_shares_token ON public.trip_shares(share_token) WHERE is_active = true;
ALTER TABLE public.trip_shares ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own trip shares" ON public.trip_shares FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Public read by valid token" ON public.trip_shares FOR SELECT USING (is_active = true AND expires_at > now());

CREATE TABLE public.safe_zones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  zone_type text NOT NULL CHECK (zone_type IN ('police','hospital','embassy','hotel','tourist_zone','government')),
  city text NOT NULL,
  country text NOT NULL,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  phone_number text,
  open_24_7 boolean DEFAULT false,
  trust_score integer DEFAULT 80,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_safe_zones_geo ON public.safe_zones(latitude, longitude);
ALTER TABLE public.safe_zones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read safe zones" ON public.safe_zones FOR SELECT USING (true);
CREATE POLICY "Admins manage safe zones" ON public.safe_zones FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.sos_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  latitude numeric,
  longitude numeric,
  accuracy_meters numeric,
  message text,
  contacts_notified jsonb NOT NULL DEFAULT '[]',
  embassy_notified uuid,
  ops_notified boolean DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','acknowledged','resolved','false_alarm')),
  resolved_at timestamptz,
  resolved_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.sos_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sos" ON public.sos_events FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins read all sos" ON public.sos_events FOR SELECT USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.ride_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  women_only_driver boolean DEFAULT false,
  preferred_languages text[] DEFAULT ARRAY['fr'],
  accessibility_needs jsonb DEFAULT '{}',
  diaspora_mode boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ride_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own ride prefs" ON public.ride_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.driver_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  declared_gender text CHECK (declared_gender IN ('female','male','non_binary','prefer_not_to_say')),
  accepts_women_only boolean DEFAULT false,
  languages text[] DEFAULT ARRAY['fr'],
  is_verified boolean DEFAULT false,
  vehicle_info jsonb DEFAULT '{}',
  rating numeric DEFAULT 0,
  total_rides integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.driver_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Drivers manage own profile" ON public.driver_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Public read driver profiles" ON public.driver_profiles FOR SELECT USING (true);

-- Trigger for ride_preferences updated_at
CREATE TRIGGER trg_ride_prefs_updated BEFORE UPDATE ON public.ride_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_driver_prof_updated BEFORE UPDATE ON public.driver_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_fraud_rules_updated BEFORE UPDATE ON public.fraud_rules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Velocity check helper
CREATE OR REPLACE FUNCTION public.bump_velocity_counter(
  p_actor_key text, p_actor_type text, p_counter_type text, p_window_minutes integer
) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  v_window_start timestamptz := date_trunc('minute', now());
  v_count integer;
BEGIN
  INSERT INTO velocity_counters(actor_key, actor_type, counter_type, count, window_start, expires_at)
  VALUES (p_actor_key, p_actor_type, p_counter_type, 1, v_window_start, now() + make_interval(mins => p_window_minutes))
  ON CONFLICT (actor_key, actor_type, counter_type, window_start)
  DO UPDATE SET count = velocity_counters.count + 1
  RETURNING count INTO v_count;

  DELETE FROM velocity_counters WHERE expires_at < now();
  RETURN v_count;
END;
$$;

-- Seed embassies (sample — Togo as host country)
INSERT INTO public.embassy_directory (host_country, source_country, embassy_name, city, phone_number, emergency_phone) VALUES
('TG','FR','Ambassade de France','Lomé','+228 22 23 46 00','+228 90 04 02 02'),
('TG','US','U.S. Embassy Lomé','Lomé','+228 22 61 54 70','+228 90 23 12 34'),
('TG','DE','Deutsche Botschaft','Lomé','+228 22 23 32 32',NULL),
('CI','FR','Ambassade de France','Abidjan','+225 27 20 20 04 04','+225 07 07 99 11 11'),
('SN','FR','Ambassade de France','Dakar','+221 33 839 51 00','+221 77 569 02 02'),
('GH','US','U.S. Embassy Accra','Accra','+233 30 274 1000','+233 30 274 1775');

-- Seed safe zones (sample — Lomé)
INSERT INTO public.safe_zones (name, zone_type, city, country, latitude, longitude, phone_number, open_24_7) VALUES
('Commissariat Central de Lomé','police','Lomé','TG',6.1319,1.2228,'117',true),
('CHU Sylvanus Olympio','hospital','Lomé','TG',6.1336,1.2147,'+228 22 21 25 01',true),
('Hôtel 2 Février','hotel','Lomé','TG',6.1288,1.2218,'+228 22 21 00 21',true),
('Aéroport Gnassingbé Eyadéma','government','Lomé','TG',6.1656,1.2546,NULL,true);
