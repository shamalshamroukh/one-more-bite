-- Additive account ownership migration for verified Supabase Auth users.
-- Existing customer ids, profiles, and orders remain intact. Legacy rows are
-- linked only by the API after Supabase verifies the matching email address.

ALTER TABLE public.bakery_customers
  ADD COLUMN IF NOT EXISTS user_id uuid;

ALTER TABLE public.bakery_orders
  ADD COLUMN IF NOT EXISTS user_id uuid;

CREATE UNIQUE INDEX IF NOT EXISTS bakery_customers_user_id_unique
  ON public.bakery_customers (user_id)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS bakery_orders_user_created_at_idx
  ON public.bakery_orders (user_id, created_at DESC)
  WHERE user_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'bakery_customers_user_id_fkey'
      AND conrelid = 'public.bakery_customers'::regclass
  ) THEN
    ALTER TABLE public.bakery_customers
      ADD CONSTRAINT bakery_customers_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'bakery_orders_user_id_fkey'
      AND conrelid = 'public.bakery_orders'::regclass
  ) THEN
    ALTER TABLE public.bakery_orders
      ADD CONSTRAINT bakery_orders_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.bakery_favorites (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_slug text NOT NULL REFERENCES public.products(slug) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT bakery_favorites_pkey PRIMARY KEY (user_id, product_slug)
);

ALTER TABLE public.bakery_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bakery_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bakery_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS bakery_customers_select_own ON public.bakery_customers;
CREATE POLICY bakery_customers_select_own
  ON public.bakery_customers FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bakery_customers_update_own ON public.bakery_customers;
CREATE POLICY bakery_customers_update_own
  ON public.bakery_customers FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bakery_orders_select_own ON public.bakery_orders;
CREATE POLICY bakery_orders_select_own
  ON public.bakery_orders FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bakery_favorites_select_own ON public.bakery_favorites;
CREATE POLICY bakery_favorites_select_own
  ON public.bakery_favorites FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bakery_favorites_insert_own ON public.bakery_favorites;
CREATE POLICY bakery_favorites_insert_own
  ON public.bakery_favorites FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS bakery_favorites_delete_own ON public.bakery_favorites;
CREATE POLICY bakery_favorites_delete_own
  ON public.bakery_favorites FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON TABLE public.bakery_customers FROM anon;
REVOKE ALL ON TABLE public.bakery_orders FROM anon;
REVOKE ALL ON TABLE public.bakery_favorites FROM anon;

GRANT SELECT, UPDATE ON TABLE public.bakery_customers TO authenticated;
GRANT SELECT ON TABLE public.bakery_orders TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.bakery_favorites TO authenticated;
