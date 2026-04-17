-- 1. Diaspora claim codes (Two-User Handshake)
CREATE TABLE public.diaspora_claim_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  diaspora_booking_id uuid REFERENCES public.diaspora_bookings(id) ON DELETE CASCADE,
  booker_id uuid NOT NULL,
  beneficiary_phone text NOT NULL,
  beneficiary_name text,
  claim_code text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','delivered','claimed','checked_in','expired','cancelled')),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  claimed_at timestamptz,
  checked_in_at timestamptz,
  payout_released_at timestamptz,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_claim_codes_code ON public.diaspora_claim_codes(claim_code);
CREATE INDEX idx_claim_codes_booker ON public.diaspora_claim_codes(booker_id);
ALTER TABLE public.diaspora_claim_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Bookers view own claim codes" ON public.diaspora_claim_codes
  FOR SELECT USING (auth.uid() = booker_id);
CREATE POLICY "Bookers create own claim codes" ON public.diaspora_claim_codes
  FOR INSERT WITH CHECK (auth.uid() = booker_id);
CREATE POLICY "Bookers update own claim codes" ON public.diaspora_claim_codes
  FOR UPDATE USING (auth.uid() = booker_id);
CREATE POLICY "Admins manage all claim codes" ON public.diaspora_claim_codes
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_claim_codes_updated_at
  BEFORE UPDATE ON public.diaspora_claim_codes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Proof of Presence — immutable signed evidence bundles
CREATE TABLE public.proof_of_presence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  agent_id uuid NOT NULL,
  verification_id uuid REFERENCES public.property_verifications(id) ON DELETE SET NULL,
  photo_url text NOT NULL,
  photo_hash text NOT NULL,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  captured_at timestamptz NOT NULL,
  bundle_hash text NOT NULL UNIQUE,
  device_metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_proof_property ON public.proof_of_presence(property_id);
ALTER TABLE public.proof_of_presence ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view proof bundles" ON public.proof_of_presence
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Agents submit proof" ON public.proof_of_presence
  FOR INSERT WITH CHECK (auth.uid() = agent_id AND (has_role(auth.uid(), 'agent'::app_role) OR has_role(auth.uid(), 'admin'::app_role)));

-- 3. Webhook idempotency
CREATE TABLE public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  external_event_id text NOT NULL,
  event_type text NOT NULL,
  payload jsonb,
  processed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(provider, external_event_id)
);
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view webhook events" ON public.webhook_events
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- 4. Search outbox (search-aside pattern)
CREATE TABLE public.search_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  operation text NOT NULL CHECK (operation IN ('upsert','delete')),
  payload jsonb,
  processed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_outbox_unprocessed ON public.search_outbox(processed) WHERE processed = false;
ALTER TABLE public.search_outbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view outbox" ON public.search_outbox
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- 5. Auto-revoke verification when property changes significantly
CREATE OR REPLACE FUNCTION public.revoke_property_verification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.title IS DISTINCT FROM OLD.title)
     OR (NEW.location IS DISTINCT FROM OLD.location)
     OR (NEW.latitude IS DISTINCT FROM OLD.latitude)
     OR (NEW.longitude IS DISTINCT FROM OLD.longitude)
     OR (NEW.price_per_night IS DISTINCT FROM OLD.price_per_night)
     OR (NEW.images IS DISTINCT FROM OLD.images) THEN

    UPDATE public.property_verifications
      SET status = 'revoked',
          rejection_reason = COALESCE(rejection_reason, 'Property changed significantly — re-verification required'),
          updated_at = now()
      WHERE property_id = NEW.id AND status = 'verified';

    INSERT INTO public.search_outbox(entity_type, entity_id, operation, payload)
      VALUES ('property', NEW.id, 'upsert', to_jsonb(NEW));
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_revoke_verification_on_change
  AFTER UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.revoke_property_verification();

-- 6. Search outbox push on property insert/update/delete
CREATE OR REPLACE FUNCTION public.enqueue_property_search()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.search_outbox(entity_type, entity_id, operation, payload)
      VALUES ('property', OLD.id, 'delete', to_jsonb(OLD));
    RETURN OLD;
  ELSE
    INSERT INTO public.search_outbox(entity_type, entity_id, operation, payload)
      VALUES ('property', NEW.id, 'upsert', to_jsonb(NEW));
    RETURN NEW;
  END IF;
END;
$$;

CREATE TRIGGER trg_property_search_outbox
  AFTER INSERT OR UPDATE OR DELETE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.enqueue_property_search();