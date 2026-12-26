-- ============================================================
-- Cardanova Spices — Customer Passwordless Accounts Migration 010
-- Tightens domestic_orders RLS so:
--   1. Admins (owner, admin, editor) can view & update ALL orders.
--   2. Signed-in customers can ONLY view their own orders
--      (matched by verified JWT email).
-- ============================================================

-- Tighten SELECT policy
DROP POLICY IF EXISTS "Admins can view domestic orders" ON public.domestic_orders;
DROP POLICY IF EXISTS "Customers can view own domestic orders" ON public.domestic_orders;

CREATE POLICY "Admins can view domestic orders"
  ON public.domestic_orders
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Customers can view own domestic orders"
  ON public.domestic_orders
  FOR SELECT
  TO authenticated
  USING (
    customer_email IS NOT NULL
    AND LOWER(customer_email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  );

-- Tighten UPDATE policy for authenticated users so customers cannot edit other orders
DROP POLICY IF EXISTS "Admins can update domestic orders" ON public.domestic_orders;

CREATE POLICY "Admins can update domestic orders"
  ON public.domestic_orders
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Helpful index for fast customer order history lookup
CREATE INDEX IF NOT EXISTS idx_domestic_orders_customer_email
  ON public.domestic_orders (LOWER(customer_email));
