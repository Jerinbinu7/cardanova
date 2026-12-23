-- ============================================================
-- Cardanova Spices — Storefront Config Migration 009
-- Stores live CMS-managed storefront configurations:
--   - retail_products     (Domestic Shop packets, pricing, multi-photo galleries, specs)
--   - gift_hamper_config  (Sizes, quantity discount tiers, gallery, 4 spices, occasion presets)
--   - shop_categories     (Homepage "Shop by Category — Our Services" cards & trust strip)
--   - store_config        (Free shipping threshold, shipping fee, delivery window, UPI config)
-- Run this in the Supabase SQL Editor (project → SQL Editor)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.storefront_config (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep updated_at fresh on every update
CREATE OR REPLACE FUNCTION public.update_storefront_config_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_storefront_config_updated_at ON public.storefront_config;
CREATE TRIGGER trg_storefront_config_updated_at
  BEFORE UPDATE ON public.storefront_config
  FOR EACH ROW
  EXECUTE FUNCTION public.update_storefront_config_timestamp();

-- Enable RLS
ALTER TABLE public.storefront_config ENABLE ROW LEVEL SECURITY;

-- Public read access so all website visitors see live admin updates immediately
DROP POLICY IF EXISTS "storefront_config_public_read" ON public.storefront_config;
CREATE POLICY "storefront_config_public_read" ON public.storefront_config
  FOR SELECT TO anon, authenticated
  USING (TRUE);

-- Admin write access (owner, admin, editor)
DROP POLICY IF EXISTS "storefront_config_admin_write" ON public.storefront_config;
CREATE POLICY "storefront_config_admin_write" ON public.storefront_config
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
