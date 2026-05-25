
CREATE TABLE IF NOT EXISTS public.tos_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tos_version text NOT NULL,
  document_hash text,
  ip_address text,
  user_agent text,
  full_name text,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, tos_version)
);

CREATE INDEX IF NOT EXISTS idx_tos_acceptances_user ON public.tos_acceptances(user_id);

ALTER TABLE public.tos_acceptances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users insert own acceptance"
  ON public.tos_acceptances FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users view own acceptance"
  ON public.tos_acceptances FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.has_accepted_tos(_user_id uuid, _version text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.tos_acceptances
    WHERE user_id = _user_id AND tos_version = _version
  );
$$;
