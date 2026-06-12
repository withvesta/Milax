# Stationery & Office Supplies E-Commerce + Inventory System
## Detailed Implementation Plan for Agent Execution

**Stack:** Next.js 14 (App Router) · Supabase (DB, Auth, Storage, Realtime) · Tailwind CSS · shadcn/ui · Resend (email) · jsPDF (receipts)

---

## 1. PROJECT STRUCTURE

```
/
├── app/
│   ├── (store)/                  # Customer-facing storefront
│   │   ├── page.tsx              # Homepage / product listing
│   │   ├── products/
│   │   │   ├── page.tsx          # All products with filter/search
│   │   │   └── [slug]/page.tsx   # Single product detail
│   │   ├── services/
│   │   │   ├── page.tsx          # Services listing
│   │   │   └── [slug]/page.tsx   # Service detail + booking form
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx          # Customer order history
│   │   │   └── [id]/page.tsx     # Single order tracking
│   │   └── account/page.tsx
│   ├── (admin)/
│   │   ├── admin/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── products/
│   │   │   │   ├── page.tsx      # Product list + manage
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   ├── services/
│   │   │   │   ├── page.tsx
│   │   │   │   └── new/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx      # All orders with filters
│   │   │   │   └── [id]/page.tsx # Order detail + status update
│   │   │   ├── inventory/page.tsx
│   │   │   ├── customers/page.tsx
│   │   │   └── delivery/page.tsx
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── callback/route.ts
│   └── api/
│       ├── orders/route.ts
│       ├── products/route.ts
│       ├── upload/route.ts
│       └── notify/route.ts
├── components/
│   ├── store/                    # Storefront components
│   ├── admin/                    # Admin components
│   └── shared/                   # Shared UI components
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── email/
│   │   └── templates.ts
│   └── pdf/
│       └── receipt.ts
├── middleware.ts                  # Route protection
└── types/
    └── index.ts                   # All TypeScript types
```

---

## 2. SUPABASE DATABASE SCHEMA

Execute the following SQL in the Supabase SQL editor in order:

### 2.1 — Enable Extensions
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### 2.2 — Profiles Table (extends Supabase auth.users)
```sql
CREATE TABLE profiles (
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
  INSERT INTO profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### 2.3 — Categories Table
```sql
CREATE TABLE categories (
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
  ('Services', 'services', '⚙️');
```

### 2.4 — Products Table
```sql
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_at_price DECIMAL(10,2),        -- For showing discounts
  category_id UUID REFERENCES categories(id),
  sku TEXT UNIQUE,
  stock_quantity INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 10, -- Alert when stock hits this
  unit TEXT DEFAULT 'piece',              -- piece, ream, box, etc.
  images TEXT[],                          -- Array of Supabase Storage URLs
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  weight_kg DECIMAL(5,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_active ON products(is_active);
```

### 2.5 — Services Table
```sql
CREATE TABLE services (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  price_unit TEXT DEFAULT 'per job',      -- per page, per copy, per unit
  turnaround_days INTEGER DEFAULT 1,
  requires_file_upload BOOLEAN DEFAULT false,
  options JSONB,                          -- e.g. {"sizes": ["A4","A3"], "colors": ["BW","Color"]}
  images TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed services
INSERT INTO services (name, slug, description, base_price, price_unit, requires_file_upload) VALUES
  ('Screen Printing', 'screen-printing', 'Custom screen printing on t-shirts, bags, and more', 500.00, 'per unit', true),
  ('Book Binding', 'book-binding', 'Professional binding for reports, theses, and documents', 150.00, 'per copy', false),
  ('Normal Printing', 'normal-printing', 'Black & white and colour document printing', 5.00, 'per page', true);
```

### 2.6 — Delivery Zones Table
```sql
CREATE TABLE delivery_zones (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  fee DECIMAL(10,2) NOT NULL,
  estimated_days INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed zones (adjust to actual locations)
INSERT INTO delivery_zones (name, description, fee, estimated_days) VALUES
  ('CBD / Town Centre', 'Within 5km of shop', 100.00, 1),
  ('Suburbs', '5–20km radius', 200.00, 1),
  ('Outskirts', '20–50km radius', 350.00, 2),
  ('Upcountry', 'Outside 50km', 500.00, 3);
```

### 2.7 — Orders Table
```sql
CREATE TABLE orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,     -- e.g. ORD-20240001
  customer_id UUID REFERENCES profiles(id),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  status TEXT DEFAULT 'pending' CHECK (
    status IN ('pending','confirmed','processing','ready','dispatched','delivered','cancelled')
  ),
  subtotal DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  delivery_zone_id UUID REFERENCES delivery_zones(id),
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

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
```

### 2.8 — Order Items Table
```sql
CREATE TABLE order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  item_type TEXT CHECK (item_type IN ('product', 'service')),
  product_id UUID REFERENCES products(id),
  service_id UUID REFERENCES services(id),
  name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  specifications JSONB,               -- For service custom specs
  uploaded_file_url TEXT,             -- For print jobs
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.9 — Order Status History
```sql
CREATE TABLE order_status_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  changed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.10 — Stock Alerts Table
```sql
CREATE TABLE stock_alerts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  alert_type TEXT DEFAULT 'low_stock' CHECK (alert_type IN ('low_stock', 'out_of_stock')),
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2.11 — Auto-update Timestamps Trigger
```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 2.12 — Auto-generate Order Number
```sql
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
DECLARE seq INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO seq FROM orders;
  NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYY') || LPAD(seq::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION generate_order_number();
```

### 2.13 — Row Level Security (RLS)
```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_alerts ENABLE ROW LEVEL SECURITY;

-- Profiles: users see their own, admins see all
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admin full access profiles" ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Products: public read, admin write
CREATE POLICY "Anyone can view active products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Admin manages products" ON products FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Orders: customers see own, admin sees all
CREATE POLICY "Customers view own orders" ON orders FOR SELECT USING (customer_id = auth.uid());
CREATE POLICY "Customers create orders" ON orders FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Admin manages all orders" ON orders FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Stock alerts: admin only
CREATE POLICY "Admin views stock alerts" ON stock_alerts FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);
```

---

## 3. SUPABASE STORAGE SETUP

In the Supabase dashboard, create two storage buckets:

```
Bucket: product-images   → Public: true
Bucket: service-files    → Public: false  (customer print uploads — private)
```

Add the following storage policies:

```sql
-- Allow admin to upload product images
CREATE POLICY "Admin uploads product images" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'product-images' AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- Allow public to view product images
CREATE POLICY "Public view product images" ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Allow customers to upload print files
CREATE POLICY "Customers upload service files" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'service-files' AND auth.uid() IS NOT NULL);
```

---

## 4. ENVIRONMENT VARIABLES

Create `.env.local` with:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_api_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAIL=owner@yourshop.com
```

---

## 5. PACKAGE INSTALLATION

```bash
npx create-next-app@latest stationery-shop --typescript --tailwind --app --src-dir=false
cd stationery-shop
npx shadcn-ui@latest init

npm install @supabase/supabase-js @supabase/ssr
npm install resend
npm install jspdf jspdf-autotable
npm install lucide-react
npm install react-hot-toast
npm install @tanstack/react-query
npm install zustand                      # Cart state management
npm install react-dropzone               # File upload UI
npm install recharts                     # Admin analytics charts
npm install date-fns                     # Date formatting
npm install zod                          # Form validation
npm install react-hook-form @hookform/resolvers
npm install slugify                      # Auto-generate slugs
```

---

## 6. SUPABASE CLIENT SETUP

### `lib/supabase/client.ts`
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### `lib/supabase/server.ts`
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try { cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options))
          } catch {}
        },
      },
    }
  )
}
```

### `middleware.ts` (root)
```typescript
import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return request.cookies.getAll() },
      setAll(cs) { cs.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options)) }
    }}
  )
  const { data: { user } } = await supabase.auth.getUser()

  // Protect /admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!user) return NextResponse.redirect(new URL('/auth/login', request.url))
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin')
      return NextResponse.redirect(new URL('/', request.url))
  }

  // Protect /orders, /account routes
  if (['/orders', '/account', '/checkout'].some(p => request.nextUrl.pathname.startsWith(p))) {
    if (!user) return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin/:path*', '/orders/:path*', '/account/:path*', '/checkout/:path*']
}
```

---

## 7. TYPESCRIPT TYPES

### `types/index.ts`
```typescript
export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  role: 'customer' | 'admin'
  created_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  compare_at_price: number | null
  category_id: string
  category?: Category
  sku: string | null
  stock_quantity: number
  low_stock_threshold: number
  unit: string
  images: string[]
  is_active: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
}

export interface Service {
  id: string
  name: string
  slug: string
  description: string | null
  base_price: number
  price_unit: string
  turnaround_days: number
  requires_file_upload: boolean
  options: Record<string, string[]> | null
  images: string[]
  is_active: boolean
}

export interface DeliveryZone {
  id: string
  name: string
  description: string | null
  fee: number
  estimated_days: number
  is_active: boolean
}

export interface Order {
  id: string
  order_number: string
  customer_id: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  status: OrderStatus
  subtotal: number
  delivery_fee: number
  total: number
  delivery_zone_id: string | null
  delivery_zone?: DeliveryZone
  delivery_address: string | null
  payment_method: string
  payment_status: string
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export type OrderStatus =
  | 'pending' | 'confirmed' | 'processing'
  | 'ready' | 'dispatched' | 'delivered' | 'cancelled'

export interface OrderItem {
  id: string
  order_id: string
  item_type: 'product' | 'service'
  product_id: string | null
  service_id: string | null
  name: string
  quantity: number
  unit_price: number
  total_price: number
  specifications: Record<string, unknown> | null
  uploaded_file_url: string | null
}

export interface CartItem {
  id: string
  type: 'product' | 'service'
  name: string
  price: number
  quantity: number
  image?: string
  specifications?: Record<string, unknown>
}
```

---

## 8. CART STATE (ZUSTAND)

### `lib/store/cart.ts`
```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  total: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => set(state => {
        const existing = state.items.find(i => i.id === item.id)
        if (existing) {
          return { items: state.items.map(i =>
            i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
          )}
        }
        return { items: [...state.items, item] }
      }),
      removeItem: (id) => set(state => ({ items: state.items.filter(i => i.id !== id) })),
      updateQuantity: (id, quantity) => set(state => ({
        items: quantity <= 0
          ? state.items.filter(i => i.id !== id)
          : state.items.map(i => i.id === id ? { ...i, quantity } : i)
      })),
      clearCart: () => set({ items: [] }),
      total: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: 'cart-storage' }
  )
)
```

---

## 9. COMPONENT BUILD LIST

Build components in this exact order:

### Phase 1 — Shared & Auth
1. `components/shared/Navbar.tsx` — Logo, nav links, cart icon with count, login/account
2. `components/shared/Footer.tsx` — Links, contact info, social
3. `components/shared/CartDrawer.tsx` — Slide-out cart sidebar
4. `app/auth/login/page.tsx` — Supabase email/password login
5. `app/auth/register/page.tsx` — Registration with name, email, phone, password
6. `app/auth/callback/route.ts` — OAuth callback handler

### Phase 2 — Storefront
7. `app/(store)/page.tsx` — Homepage: hero banner, featured products, services section, categories
8. `app/(store)/products/page.tsx` — Product grid with category filter sidebar, search bar, sort
9. `app/(store)/products/[slug]/page.tsx` — Product detail: images, description, price, add to cart
10. `app/(store)/services/page.tsx` — Services cards with pricing
11. `app/(store)/services/[slug]/page.tsx` — Service detail with booking/order form + file upload
12. `app/(store)/cart/page.tsx` — Cart review, quantity edit, remove items, subtotal
13. `app/(store)/checkout/page.tsx` — Delivery zone select, address, customer info, order summary
14. `app/(store)/orders/page.tsx` — Customer's order history list
15. `app/(store)/orders/[id]/page.tsx` — Order detail with live status timeline

### Phase 3 — Admin Dashboard
16. `app/(admin)/admin/dashboard/page.tsx` — Stats cards + charts + recent orders + stock alerts
17. `app/(admin)/admin/products/page.tsx` — Products table with search, filter, stock status
18. `app/(admin)/admin/products/new/page.tsx` — Add product form with image upload
19. `app/(admin)/admin/products/[id]/edit/page.tsx` — Edit product
20. `app/(admin)/admin/services/page.tsx` — Services management
21. `app/(admin)/admin/orders/page.tsx` — All orders with status tabs and filter
22. `app/(admin)/admin/orders/[id]/page.tsx` — Order detail, status update, customer info
23. `app/(admin)/admin/inventory/page.tsx` — Stock levels, low stock alerts, bulk update
24. `app/(admin)/admin/customers/page.tsx` — Customer list with order counts
25. `app/(admin)/admin/delivery/page.tsx` — Delivery zone management

### Phase 4 — Utility Modules
26. `lib/email/templates.ts` — Email templates (order confirmation, status update, low stock)
27. `app/api/notify/route.ts` — Email send API using Resend
28. `lib/pdf/receipt.ts` — PDF receipt generator using jsPDF
29. `app/api/orders/route.ts` — POST: create order, decrement stock, trigger email

---

## 10. KEY FEATURE IMPLEMENTATIONS

### 10.1 — Create Order API (`app/api/orders/route.ts`)
```typescript
// POST /api/orders
// 1. Validate cart items against current stock
// 2. Create order record
// 3. Insert order_items records
// 4. Decrement product stock_quantity for each product item
// 5. Check if any product hits low_stock_threshold → insert stock_alert
// 6. Send confirmation email to customer via Resend
// 7. Send new order notification email to admin
// 8. Return order_id and order_number

export async function POST(request: Request) {
  const supabase = createClient()  // service role for stock update
  const body = await request.json()
  // ... implementation
}
```

### 10.2 — Real-time Order Notifications (Admin)
```typescript
// In admin orders page, subscribe to new orders
useEffect(() => {
  const channel = supabase
    .channel('new-orders')
    .on('postgres_changes', {
      event: 'INSERT', schema: 'public', table: 'orders'
    }, (payload) => {
      toast.success(`New order: ${payload.new.order_number}`)
      refetchOrders()
    })
    .subscribe()
  return () => supabase.removeChannel(channel)
}, [])
```

### 10.3 — Low Stock Alert Detection
```typescript
// After every order, run this check server-side
async function checkLowStock(productIds: string[]) {
  const { data: products } = await supabase
    .from('products')
    .select('id, name, stock_quantity, low_stock_threshold')
    .in('id', productIds)

  for (const product of products ?? []) {
    if (product.stock_quantity <= product.low_stock_threshold) {
      await supabase.from('stock_alerts').upsert({
        product_id: product.id,
        alert_type: product.stock_quantity === 0 ? 'out_of_stock' : 'low_stock',
        is_resolved: false
      }, { onConflict: 'product_id' })
      // Send email to admin
    }
  }
}
```

### 10.4 — Product Image Upload (Admin)
```typescript
// Upload to Supabase Storage, store URL array in products.images
async function uploadProductImage(file: File, productId: string): Promise<string> {
  const path = `${productId}/${Date.now()}-${file.name}`
  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, file, { upsert: true })
  if (error) throw error
  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  return data.publicUrl
}
```

### 10.5 — PDF Receipt Generator
```typescript
// lib/pdf/receipt.ts using jsPDF
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export function generateReceipt(order: Order): Blob {
  const doc = new jsPDF()
  doc.setFontSize(20)
  doc.text('RECEIPT', 105, 20, { align: 'center' })
  doc.text(`Order: ${order.order_number}`, 14, 40)
  // ... add table of items, totals, delivery info
  autoTable(doc, {
    head: [['Item', 'Qty', 'Unit Price', 'Total']],
    body: order.order_items!.map(i => [
      i.name, i.quantity, `KES ${i.unit_price}`, `KES ${i.total_price}`
    ]),
    startY: 60
  })
  return doc.output('blob')
}
```

---

## 11. ADMIN DASHBOARD — STATS QUERIES

```typescript
// Revenue this month
const { data: revenue } = await supabase
  .from('orders')
  .select('total')
  .eq('payment_status', 'paid')
  .gte('created_at', startOfMonth)

// Pending orders count
const { count: pendingCount } = await supabase
  .from('orders')
  .select('*', { count: 'exact' })
  .eq('status', 'pending')

// Low stock count
const { count: lowStockCount } = await supabase
  .from('stock_alerts')
  .select('*', { count: 'exact' })
  .eq('is_resolved', false)

// Orders by status (for chart)
const { data: ordersByStatus } = await supabase
  .rpc('get_orders_by_status')  // Create this as a Postgres function
```

---

## 12. UI DESIGN TOKENS

Use this design system throughout the app:

```css
/* globals.css */
:root {
  --brand-primary: #1B4F72;     /* Deep navy blue — professional, trust */
  --brand-accent:  #F39C12;     /* Amber — energy, CTAs */
  --brand-light:   #EAF4FB;     /* Light blue tint — backgrounds */
  --success:       #27AE60;
  --warning:       #F39C12;
  --danger:        #E74C3C;
  --text-primary:  #1A1A2E;
  --text-muted:    #6B7280;
  --border:        #E5E7EB;
  --radius:        8px;
}
```

---

## 13. DEPLOYMENT CHECKLIST

Before going live:

- [ ] Set all environment variables in Vercel dashboard
- [ ] Enable Supabase email confirmations (Auth → Settings)
- [ ] Set up custom SMTP or use Resend for transactional email
- [ ] Create admin user manually in Supabase Auth, then set `role = 'admin'` in profiles table
- [ ] Upload initial product catalog via admin dashboard
- [ ] Set up delivery zones with correct prices
- [ ] Test full order flow: add to cart → checkout → admin notification → status update → customer notification
- [ ] Test low stock alert trigger
- [ ] Set up Supabase database backups (Settings → Backups)
- [ ] Configure custom domain on Vercel
- [ ] Run Lighthouse audit for performance and accessibility

---

## 14. DEVELOPMENT EXECUTION ORDER FOR AGENT

Execute phases strictly in this order:

```
PHASE 1:  Project scaffolding + package install
PHASE 2:  Supabase schema (all SQL from Section 2)
PHASE 3:  Storage buckets + policies (Section 3)
PHASE 4:  Environment variables + Supabase client setup (Section 4-6)
PHASE 5:  TypeScript types + Zustand cart store (Section 7-8)
PHASE 6:  Middleware + route protection
PHASE 7:  Auth pages (login + register + callback)
PHASE 8:  Shared layout components (Navbar, Footer, CartDrawer)
PHASE 9:  Customer storefront pages (Section 9, Phase 2 order)
PHASE 10: Order creation API + stock decrement + email
PHASE 11: Admin dashboard pages (Section 9, Phase 3 order)
PHASE 12: PDF receipt + real-time notifications
PHASE 13: Polish, error states, loading skeletons
PHASE 14: Testing + deployment
```

---

*Generated for: Stationery & Office Supplies E-Commerce + Inventory System*
*Stack: Next.js 14 App Router + Supabase + Tailwind CSS + shadcn/ui*
