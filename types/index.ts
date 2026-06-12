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
  delivery_notes: string | null
  payment_method: string
  payment_status: string
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'ready'
  | 'dispatched'
  | 'delivered'
  | 'cancelled'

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
  id: string // product id or service id + specifications hash
  product_id?: string
  service_id?: string
  type: 'product' | 'service'
  name: string
  price: number
  quantity: number
  image?: string
  specifications?: Record<string, unknown>
}
