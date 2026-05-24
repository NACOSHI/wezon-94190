
-- ============ PHASE C ============
CREATE TABLE IF NOT EXISTS public.demand_curves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  month integer NOT NULL CHECK (month BETWEEN 1 AND 12),
  demand_index numeric(5,2) NOT NULL DEFAULT 1.0,
  sample_size integer NOT NULL DEFAULT 0,
  computed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(city, month)
);
ALTER TABLE public.demand_curves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read demand curves" ON public.demand_curves FOR SELECT USING (true);
CREATE POLICY "Admins manage demand curves" ON public.demand_curves FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.pricing_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  host_id uuid NOT NULL,
  suggestion_type text NOT NULL,
  current_price numeric(12,2) NOT NULL,
  suggested_price numeric(12,2) NOT NULL,
  reason text NOT NULL,
  occupancy_pct numeric(5,2),
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  acted_at timestamptz
);
ALTER TABLE public.pricing_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hosts view own suggestions" ON public.pricing_suggestions FOR SELECT USING (auth.uid() = host_id);
CREATE POLICY "Hosts update own suggestions" ON public.pricing_suggestions FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "Admins manage suggestions" ON public.pricing_suggestions FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.airport_surge (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  airport_code text NOT NULL,
  surge_multiplier numeric(4,2) NOT NULL DEFAULT 1.0,
  arrivals_7d integer NOT NULL DEFAULT 0,
  baseline integer NOT NULL DEFAULT 0,
  active_until timestamptz NOT NULL,
  computed_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.airport_surge ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read airport surge" ON public.airport_surge FOR SELECT USING (true);
CREATE POLICY "Admins manage airport surge" ON public.airport_surge FOR ALL USING (has_role(auth.uid(),'admin'));

-- ============ PHASE D ============
CREATE TABLE IF NOT EXISTS public.cleaner_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone text,
  city text,
  latitude numeric,
  longitude numeric,
  is_available boolean NOT NULL DEFAULT true,
  rating numeric(3,2) NOT NULL DEFAULT 0,
  total_jobs integer NOT NULL DEFAULT 0,
  hourly_rate numeric(10,2),
  currency text NOT NULL DEFAULT 'XOF',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.cleaner_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cleaners manage own profile" ON public.cleaner_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Public read cleaner profiles" ON public.cleaner_profiles FOR SELECT USING (true);

CREATE TABLE IF NOT EXISTS public.cleaning_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cleaning_schedule_id uuid NOT NULL,
  before_photo_urls text[] NOT NULL DEFAULT '{}',
  after_photo_urls text[] NOT NULL DEFAULT '{}',
  cleanliness_score integer,
  flags jsonb NOT NULL DEFAULT '[]',
  ai_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.cleaning_inspections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hosts view own inspections" ON public.cleaning_inspections FOR SELECT USING (
  EXISTS(SELECT 1 FROM cleaning_schedules cs WHERE cs.id = cleaning_inspections.cleaning_schedule_id AND cs.host_id = auth.uid())
);
CREATE POLICY "Cleaners insert inspections" ON public.cleaning_inspections FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE TABLE IF NOT EXISTS public.property_inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  host_id uuid NOT NULL,
  item_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  threshold integer NOT NULL DEFAULT 1,
  unit text DEFAULT 'unit',
  last_restocked_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.property_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hosts manage own inventory" ON public.property_inventory FOR ALL USING (auth.uid() = host_id) WITH CHECK (auth.uid() = host_id);

CREATE TABLE IF NOT EXISTS public.cleaning_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cleaner_id uuid NOT NULL,
  route_date date NOT NULL,
  ordered_schedule_ids uuid[] NOT NULL DEFAULT '{}',
  total_distance_km numeric(8,2),
  estimated_duration_min integer,
  computed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(cleaner_id, route_date)
);
ALTER TABLE public.cleaning_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cleaner views own routes" ON public.cleaning_routes FOR SELECT USING (auth.uid() = cleaner_id);
CREATE POLICY "Admins manage routes" ON public.cleaning_routes FOR ALL USING (has_role(auth.uid(),'admin'));

-- ============ PHASE E ============
CREATE TABLE IF NOT EXISTS public.chef_livestreams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid,
  chef_id uuid,
  title text NOT NULL,
  platform text NOT NULL,
  stream_url text NOT NULL,
  thumbnail_url text,
  scheduled_at timestamptz,
  is_live boolean NOT NULL DEFAULT false,
  ended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.chef_livestreams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read livestreams" ON public.chef_livestreams FOR SELECT USING (true);
CREATE POLICY "Chef manages own streams" ON public.chef_livestreams FOR ALL USING (auth.uid() = chef_id) WITH CHECK (auth.uid() = chef_id);
CREATE POLICY "Admins manage all streams" ON public.chef_livestreams FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.local_dishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  region text NOT NULL,
  country text NOT NULL,
  description text,
  ingredients text[],
  image_url text,
  is_vegetarian boolean DEFAULT false,
  is_spicy boolean DEFAULT false,
  popularity_score integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.local_dishes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read dishes" ON public.local_dishes FOR SELECT USING (true);
CREATE POLICY "Admins manage dishes" ON public.local_dishes FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.food_influencers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  display_name text NOT NULL,
  handle text UNIQUE,
  platforms jsonb NOT NULL DEFAULT '{}',
  follower_count integer DEFAULT 0,
  affiliate_code text UNIQUE,
  affiliate_rate numeric(5,2) DEFAULT 5.0,
  is_verified boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.food_influencers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read influencers" ON public.food_influencers FOR SELECT USING (true);
CREATE POLICY "Influencer manages own" ON public.food_influencers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage influencers" ON public.food_influencers FOR ALL USING (has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.food_recommendations_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  query text,
  context jsonb DEFAULT '{}',
  recommendations jsonb DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.food_recommendations_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own food log" ON public.food_recommendations_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert food log" ON public.food_recommendations_log FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

ALTER TABLE public.diaspora_bookings ADD COLUMN IF NOT EXISTS meal_gift boolean DEFAULT false;
ALTER TABLE public.diaspora_bookings ADD COLUMN IF NOT EXISTS meal_redemption_code text;

CREATE INDEX IF NOT EXISTS idx_pricing_suggestions_host ON public.pricing_suggestions(host_id, status);
CREATE INDEX IF NOT EXISTS idx_cleaner_profiles_city_avail ON public.cleaner_profiles(city, is_available);
CREATE INDEX IF NOT EXISTS idx_property_inventory_host ON public.property_inventory(host_id, property_id);
CREATE INDEX IF NOT EXISTS idx_chef_livestreams_live ON public.chef_livestreams(is_live, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_local_dishes_country ON public.local_dishes(country, region);
