-- =======================================================
-- SQL Migration: Showcase & Flyer Banners
-- Execute this in the Supabase SQL Editor (Dashboard)
-- =======================================================

-- 1. Create the showcase_items table
CREATE TABLE IF NOT EXISTS public.showcase_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE public.showcase_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can view showcase items" ON public.showcase_items;
DROP POLICY IF EXISTS "Admin manages showcase items" ON public.showcase_items;

-- 2. Create Security Policies
-- Allow anyone (including anonymous visitors) to view showcase items
CREATE POLICY "Anyone can view showcase items" 
ON public.showcase_items FOR SELECT 
USING (true);

-- Allow authenticated admins to fully manage showcase items
CREATE POLICY "Admin manages showcase items" 
ON public.showcase_items FOR ALL 
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- 3. Seed the showcase_items table with our 5 uploaded flyers
-- Delete existing entries first to avoid duplicates
DELETE FROM public.showcase_items 
WHERE title IN (
  'Printing & Photocopy Offerings',
  'Milax Corporate Catalog',
  'Printers & Custom Apparel',
  '3D Signs & Trophies',
  '2026 Calendar & Contact Hub'
);

INSERT INTO public.showcase_items (title, description, image_url, display_order) VALUES
  (
    'Printing & Photocopy Offerings', 
    'General stationery, NSSF, SHA, and KRA services guide.', 
    'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-1.jpg', 
    1
  ),
  (
    'Milax Corporate Catalog', 
    'Helb application, payslips, and business registration.', 
    'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-2.jpg', 
    2
  ),
  (
    'Printers & Custom Apparel', 
    'T-shirt printing, receipt books, and wedding cards.', 
    'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-3.jpg', 
    3
  ),
  (
    '3D Signs & Trophies', 
    'Garment printing, light boxes, plaques, and customized notebooks.', 
    'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-4.jpg', 
    4
  ),
  (
    '2026 Calendar & Contact Hub', 
    'Complete 2026 calendar and key local contact lines.', 
    'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-5.jpg', 
    5
  );
