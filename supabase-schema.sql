-- ==========================================
-- STATIONERY & OFFICE SUPPLIES SCHEMA
-- Execute this in the Supabase SQL Editor
-- ==========================================

-- Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'New Customer'),
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed categories
INSERT INTO categories (name, slug, icon) VALUES
  ('Printing Paper', 'printing-paper', '📄'),
  ('Envelopes', 'envelopes', '✉️'),
  ('Books & Notebooks', 'books-notebooks', '📚'),
  ('Inks & Toners', 'inks-toners', '🖨️'),
  ('Office Supplies', 'office-supplies', '📎'),
  ('Services', 'services', '⚙️')
ON CONFLICT (name) DO UPDATE SET icon = EXCLUDED.icon;

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_at_price DECIMAL(10,2),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sku TEXT UNIQUE,
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10,
  unit TEXT DEFAULT 'piece',
  images TEXT[],
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  weight_kg DECIMAL(5,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);

-- 4. Services Table
CREATE TABLE IF NOT EXISTS services (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  price_unit TEXT DEFAULT 'per job',
  turnaround_days INTEGER DEFAULT 1,
  requires_file_upload BOOLEAN DEFAULT false,
  options JSONB,
  images TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed services
INSERT INTO services (name, slug, description, base_price, price_unit, requires_file_upload) VALUES
  ('Screen Printing', 'screen-printing', 'Custom screen printing on t-shirts, bags, and more', 500.00, 'per unit', true),
  ('Book Binding', 'book-binding', 'Professional binding for reports, theses, and documents', 150.00, 'per copy', false),
  ('Normal Printing', 'normal-printing', 'Black & white and colour document printing', 5.00, 'per page', true)
ON CONFLICT (slug) DO NOTHING;

-- 5. Delivery Zones Table
CREATE TABLE IF NOT EXISTS delivery_zones (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  fee DECIMAL(10,2) NOT NULL,
  estimated_days INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed zones
INSERT INTO delivery_zones (name, description, fee, estimated_days) VALUES
  ('CBD / Town Centre', 'Within 5km of shop', 100.00, 1),
  ('Suburbs', '5–20km radius', 200.00, 1),
  ('Outskirts', '20–50km radius', 350.00, 2),
  ('Upcountry', 'Outside 50km', 500.00, 3)
ON CONFLICT (name) DO UPDATE SET fee = EXCLUDED.fee;

-- 6. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_number TEXT UNIQUE,
  customer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  status TEXT DEFAULT 'pending' CHECK (
    status IN ('pending','confirmed','processing','ready','dispatched','delivered','cancelled')
  ),
  subtotal DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  delivery_zone_id UUID REFERENCES delivery_zones(id) ON DELETE SET NULL,
  delivery_address TEXT,
  delivery_notes TEXT,
  payment_method TEXT DEFAULT 'cash_on_delivery',
  payment_status TEXT DEFAULT 'pending' CHECK (
    payment_status IN ('pending','paid','failed','refunded')
  ),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);

-- 7. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  item_type TEXT CHECK (item_type IN ('product', 'service')),
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  specifications JSONB,
  uploaded_file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Order Status History Table
CREATE TABLE IF NOT EXISTS order_status_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Stock Alerts Table
CREATE TABLE IF NOT EXISTS stock_alerts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE UNIQUE,
  alert_type TEXT DEFAULT 'low_stock' CHECK (alert_type IN ('low_stock', 'out_of_stock')),
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Auto-update Timestamps Triggers
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON products;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS set_updated_at ON orders;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 11. Auto-generate Order Number
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE seq INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO seq FROM orders;
  NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYY') || LPAD(seq::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_order_number ON orders;
CREATE TRIGGER set_order_number BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();

-- 12. Security Helper Functions
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 13. Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_alerts ENABLE ROW LEVEL SECURITY;

-- 14. Security Policies

-- Profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admin full access profiles" ON profiles;
CREATE POLICY "Admin full access profiles" ON profiles FOR ALL USING (is_admin());

-- Products
DROP POLICY IF EXISTS "Anyone can view active products" ON products;
CREATE POLICY "Anyone can view active products" ON products FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admin manages products" ON products;
CREATE POLICY "Admin manages products" ON products FOR ALL USING (is_admin());

-- Services
DROP POLICY IF EXISTS "Anyone can view active services" ON services;
CREATE POLICY "Anyone can view active services" ON services FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admin manages services" ON services;
CREATE POLICY "Admin manages services" ON services FOR ALL USING (is_admin());

-- Orders
DROP POLICY IF EXISTS "Customers view own orders" ON orders;
CREATE POLICY "Customers view own orders" ON orders FOR SELECT USING (customer_id = auth.uid());

DROP POLICY IF EXISTS "Customers create orders" ON orders;
CREATE POLICY "Customers create orders" ON orders FOR INSERT WITH CHECK (customer_id = auth.uid());

DROP POLICY IF EXISTS "Admin manages all orders" ON orders;
CREATE POLICY "Admin manages all orders" ON orders FOR ALL USING (is_admin());

-- Order Items
DROP POLICY IF EXISTS "Customers view own order items" ON order_items;
CREATE POLICY "Customers view own order items" ON order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid())
);

DROP POLICY IF EXISTS "Customers create order items" ON order_items;
CREATE POLICY "Customers create order items" ON order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.customer_id = auth.uid())
);

DROP POLICY IF EXISTS "Admin manages all order items" ON order_items;
CREATE POLICY "Admin manages all order items" ON order_items FOR ALL USING (is_admin());

-- Stock alerts
DROP POLICY IF EXISTS "Admin views stock alerts" ON stock_alerts;
CREATE POLICY "Admin views stock alerts" ON stock_alerts FOR ALL USING (is_admin());

-- Postgres Function for Dashboard Charts
CREATE OR REPLACE FUNCTION get_orders_by_status()
RETURNS TABLE(status TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT o.status, COUNT(*) 
  FROM orders o
  GROUP BY o.status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- 15. Storage Buckets & Policies Setup
-- ==========================================

-- Create the product-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Create the service-files bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-files', 'service-files', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies to prevent conflicts
DROP POLICY IF EXISTS "Allow public read access to product-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow admin to manage product-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access to service-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to upload service-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow owners and admins to manage service-files" ON storage.objects;

-- Policies for product-images
CREATE POLICY "Allow public read access to product-images"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

CREATE POLICY "Allow admin to manage product-images"
ON storage.objects FOR ALL
TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin())
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

-- Policies for service-files
CREATE POLICY "Allow public read access to service-files"
ON storage.objects FOR SELECT
USING (bucket_id = 'service-files');

CREATE POLICY "Allow authenticated users to upload service-files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'service-files' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Allow owners and admins to manage service-files"
ON storage.objects FOR ALL
TO authenticated
USING (
  bucket_id = 'service-files' 
  AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
)
WITH CHECK (
  bucket_id = 'service-files' 
  AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
);
