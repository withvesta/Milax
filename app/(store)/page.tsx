import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowRight, FileText, CheckCircle, Package, Settings, Sparkles } from 'lucide-react'
import Showcase from '@/components/shared/Showcase'

// Resilient fallback products if database is not seeded yet
const fallbackProducts = [
  { id: '1', name: 'Premium A4 Copy Paper', price: 650, slug: 'premium-a4-copy-paper', image: null, description: '80gsm high-speed photocopying paper.' },
  { id: '2', name: 'Manilla Envelopes A4 (Pack of 50)', price: 400, slug: 'manilla-envelopes-a4', image: null, description: 'Heavy-duty brown pocket envelopes.' },
  { id: '3', name: 'Leatherette Executive Notebook', price: 950, slug: 'leatherette-notebook', image: null, description: 'Ruled diary notebook with ribbon page marker.' },
  { id: '4', name: 'HP LaserJet Toner Black 85A', price: 7500, slug: 'hp-laserjet-toner-85a', image: null, description: 'High-yield black toner cartridge.' }
]

// Fallback services
const fallbackServices = [
  { name: 'Normal Printing', slug: 'normal-printing', description: 'Black & white and colour document printing', base_price: 5, price_unit: 'per page' },
  { name: 'Book Binding', slug: 'book-binding', description: 'Professional binding for reports, theses, and documents', base_price: 150, price_unit: 'per copy' },
  { name: 'Screen Printing', slug: 'screen-printing', description: 'Custom screen printing on t-shirts, bags, and more', base_price: 500, price_unit: 'per unit' }
]

export default async function HomePage() {
  const supabase = createClient()
  
  // Attempt to fetch from Supabase
  let categories: any[] = []
  let featuredProducts: any[] = []
  let services: any[] = []

  try {
    const { data: catData } = await supabase.from('categories').select('*').limit(6)
    if (catData) categories = catData

    const { data: prodData } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .eq('is_featured', true)
      .limit(4)
    if (prodData && prodData.length > 0) featuredProducts = prodData

    const { data: servData } = await supabase.from('services').select('*').eq('is_active', true).limit(3)
    if (servData && servData.length > 0) services = servData
  } catch (e) {
    console.error('Error fetching storefront home data:', e)
  }

  // Fallbacks if database is empty
  const activeProducts = featuredProducts.length > 0 ? featuredProducts : fallbackProducts
  const activeServices = services.length > 0 ? services : fallbackServices

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#1B4F72] text-white py-24 lg:py-32 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(243,156,18,0.15),transparent_60%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-[#F39C12] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> High-Quality Office & Custom Services
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight">
              Premium Stationery & <br />
              <span className="text-[#F39C12]">Office Support Services</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-300 max-w-xl font-medium">
              We provide top-shelf stationery supplies and dedicated printing, binding, and installation services to fuel your corporate operations.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/products"
                className="px-6 py-3.5 bg-[#F39C12] hover:bg-amber-600 text-slate-900 font-bold rounded-xl shadow-lg hover:shadow-xl hover:shadow-amber-500/20 transition-all text-sm flex items-center gap-2"
              >
                Shop Stationery <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="px-6 py-3.5 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl border border-white/20 transition-all text-sm"
              >
                Book a Service
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 hidden lg:block relative">
            <div className="w-full h-80 rounded-2xl bg-gradient-to-tr from-[#153e5a] to-[#205d86] border border-white/10 shadow-2xl flex items-center justify-center p-8 text-center">
              <div className="space-y-4">
                <div className="w-20 h-20 bg-[#EAF4FB]/10 text-[#F39C12] rounded-full mx-auto flex items-center justify-center">
                  <Package className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold">Fast Same-Day Delivery</h3>
                <p className="text-xs text-gray-300 max-w-xs">
                  Place your orders by 12 PM and get them delivered to your office desk anywhere within our zones on the very same day.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brand Showcase Section */}
      <Showcase />

      {/* 2. Categories Section */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Shop by Category</h2>
            <p className="text-sm text-gray-500 mt-1">Explore our wide collection of office supplies</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="p-6 bg-white border border-gray-100 rounded-2xl text-center hover:border-transparent hover:shadow-xl hover:shadow-blue-900/5 transition-all group"
              >
                <span className="text-3xl inline-block mb-3 transform group-hover:scale-110 transition-transform duration-300">
                  {category.icon || '📎'}
                </span>
                <h3 className="text-sm font-bold text-gray-800 truncate group-hover:text-[#1B4F72] transition-colors">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Featured Products</h2>
            <p className="text-sm text-gray-500 mt-1">Our customer favourites, handpicked for you</p>
          </div>
          <Link
            href="/products"
            className="text-sm font-bold text-[#1B4F72] hover:text-[#F39C12] transition-colors flex items-center gap-1"
          >
            See All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeProducts.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-transparent hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 flex flex-col"
            >
              {/* Image box */}
              <div className="h-48 w-full bg-gray-50 flex items-center justify-center relative overflow-hidden">
                {product.images && product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Package className="w-12 h-12 text-[#1B4F72]/20" />
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-gray-800 line-clamp-1 group-hover:text-[#1B4F72] transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{product.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-lg font-black text-[#1B4F72]">
                    KES {product.price.toLocaleString()}
                  </span>
                  <span className="text-xs font-bold text-[#F39C12] bg-[#EAF4FB] px-2.5 py-1 rounded-md">
                    Details
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Professional Services */}
      <section className="bg-gray-100/50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Need Custom Services?</h2>
            <p className="text-sm text-gray-500 mt-2">
              From large-scale document printing to structured networking deployment, our team provides reliable support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {activeServices.map((service) => (
              <div
                key={service.slug}
                className="bg-white border border-gray-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 bg-[#EAF4FB] text-[#1B4F72] rounded-xl flex items-center justify-center">
                    <Settings className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{service.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">{service.description}</p>
                  </div>
                </div>
                <div className="pt-6 mt-6 border-t border-gray-50 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-gray-400 block uppercase font-semibold">Starting at</span>
                    <span className="font-black text-[#1B4F72]">
                      KES {service.base_price} <span className="text-xs text-gray-500 font-normal">/{service.price_unit}</span>
                    </span>
                  </div>
                  <Link
                    href={`/services/${service.slug}`}
                    className="px-4 py-2 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1"
                  >
                    Book Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Trust Badges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center border-t border-gray-100 pt-16">
        <div className="space-y-2">
          <div className="w-10 h-10 bg-[#EAF4FB] text-[#1B4F72] rounded-full mx-auto flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Top-Tier Quality</h4>
          <p className="text-xs text-gray-500">Curated stationery and expert service execution.</p>
        </div>
        <div className="space-y-2">
          <div className="w-10 h-10 bg-[#EAF4FB] text-[#1B4F72] rounded-full mx-auto flex items-center justify-center">
            <Package className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Bulk Discounts</h4>
          <p className="text-xs text-gray-500">Corporate pricing structure and customized solutions.</p>
        </div>
        <div className="space-y-2">
          <div className="w-10 h-10 bg-[#EAF4FB] text-[#1B4F72] rounded-full mx-auto flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Real-time Order Tracking</h4>
          <p className="text-xs text-gray-500">Track your order statuses directly from the customer dashboard.</p>
        </div>
      </section>
    </div>
  )
}
