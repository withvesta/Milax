import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Package, Search, SlidersHorizontal, Eye } from 'lucide-react'
import ProductSortSelect from '@/components/shared/ProductSortSelect'

interface ProductsPageProps {
  searchParams: {
    category?: string
    search?: string
    sort?: string
  }
}

const fallbackProducts = [
  { id: '1', name: 'Premium A4 Copy Paper', price: 650, slug: 'premium-a4-copy-paper', image: null, description: '80gsm high-speed photocopying paper.', sku: 'PAP-A4-01', stock_quantity: 45, unit: 'ream' },
  { id: '2', name: 'Manilla Envelopes A4 (Pack of 50)', price: 400, slug: 'manilla-envelopes-a4', image: null, description: 'Heavy-duty brown pocket envelopes.', sku: 'ENV-M4-50', stock_quantity: 30, unit: 'packet' },
  { id: '3', name: 'Leatherette Executive Notebook', price: 950, slug: 'leatherette-notebook', image: null, description: 'Ruled diary notebook with ribbon page marker.', sku: 'NOT-LE-09', stock_quantity: 12, unit: 'piece' },
  { id: '4', name: 'HP LaserJet Toner Black 85A', price: 7500, slug: 'hp-laserjet-toner-85a', image: null, description: 'High-yield black toner cartridge.', sku: 'TON-HP-85A', stock_quantity: 5, unit: 'piece' },
  { id: '5', name: 'Standard Office Stapler Medium', price: 350, slug: 'standard-office-stapler', image: null, description: 'Durable steel construction desktop stapler.', sku: 'SUP-ST-05', stock_quantity: 22, unit: 'piece' },
  { id: '6', name: 'Clear Plastic Paper Sleeves (100pcs)', price: 450, slug: 'clear-paper-sleeves-100', image: null, description: 'A4 size pocket protector sheet protectors.', sku: 'SLV-A4-100', stock_quantity: 18, unit: 'packet' }
]

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const supabase = createClient()
  const selectedCategory = searchParams.category
  const searchQuery = searchParams.search
  const sortBy = searchParams.sort

  // Fetch Categories
  let categories: any[] = []
  try {
    const { data } = await supabase.from('categories').select('*').neq('slug', 'services')
    if (data) categories = data
  } catch {}

  // Fetch Products
  let products: any[] = []
  try {
    let query = supabase.from('products').select('*, category:categories(*)').eq('is_active', true)

    if (selectedCategory) {
      // Find category ID by slug
      const { data: cat } = await supabase.from('categories').select('id').eq('slug', selectedCategory).single()
      if (cat) {
        query = query.eq('category_id', cat.id)
      }
    }

    if (searchQuery) {
      query = query.ilike('name', `%${searchQuery}%`)
    }

    const { data: prodData } = await query
    if (prodData && prodData.length > 0) products = prodData
  } catch (e) {
    console.error('Error querying products:', e)
  }

  // Fallback if no database results
  if (products.length === 0 && !selectedCategory && !searchQuery) {
    products = fallbackProducts
  } else if (products.length === 0 && (selectedCategory || searchQuery)) {
    // Filter from fallbacks if we are in local fallback mode
    let localFilter = [...fallbackProducts]
    if (selectedCategory) {
      localFilter = localFilter.filter(p => p.slug.includes(selectedCategory))
    }
    if (searchQuery) {
      localFilter = localFilter.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    }
    products = localFilter
  }

  // Apply sorting
  if (sortBy === 'price_asc') {
    products.sort((a, b) => a.price - b.price)
  } else if (sortBy === 'price_desc') {
    products.sort((a, b) => b.price - a.price)
  } else {
    // Default newest first
    products.sort((a, b) => b.id.localeCompare(a.id))
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Stationery Catalog</h1>
          <p className="text-sm text-gray-500 mt-1">Browse, search, and order office items directly</p>
        </div>

        {/* Search form */}
        <form method="GET" className="relative flex-grow max-w-md">
          <input
            type="text"
            name="search"
            defaultValue={searchQuery || ''}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4F72] focus:border-transparent transition-all"
          />
          <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
          {selectedCategory && <input type="hidden" name="category" value={selectedCategory} />}
          {sortBy && <input type="hidden" name="sort" value={sortBy} />}
        </form>
      </div>

      {/* Grid container: Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-3 bg-white p-6 rounded-2xl border border-gray-100 space-y-6">
          <div className="flex items-center gap-2 font-bold text-gray-800 text-sm tracking-wide uppercase border-b border-gray-50 pb-3">
            <SlidersHorizontal className="w-4 h-4 text-[#1B4F72]" /> Filters
          </div>

          {/* Category List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Categories</h3>
            <div className="space-y-1">
              <Link
                href="/products"
                className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                  !selectedCategory
                    ? 'bg-[#EAF4FB] text-[#1B4F72]'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                All Stationery
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}${searchQuery ? `&search=${searchQuery}` : ''}`}
                  className={`block px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                    selectedCategory === cat.slug
                      ? 'bg-[#EAF4FB] text-[#1B4F72]'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-1.5">{cat.icon || '📎'}</span>
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Sort By Select */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sort by</h3>
            <ProductSortSelect initialSort={sortBy || ''} />
          </div>
        </aside>

        {/* Products Grid */}
        <main className="lg:col-span-9 space-y-6">
          {products.length === 0 ? (
            <div className="bg-white border border-gray-100 p-12 text-center rounded-2xl space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full mx-auto flex items-center justify-center text-gray-400">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">No products found</h3>
                <p className="text-sm text-gray-500 mt-1">Try refining your filters or search keywords.</p>
              </div>
              <Link
                href="/products"
                className="inline-block px-5 py-2.5 bg-[#1B4F72] text-white font-bold rounded-xl hover:bg-[#153e5a] transition-all text-sm"
              >
                Clear Filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-transparent hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Image box */}
                    <div className="h-44 w-full bg-gray-50 flex items-center justify-center relative overflow-hidden border-b border-gray-50">
                      {product.images && product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <Package className="w-12 h-12 text-[#1B4F72]/20" />
                      )}
                      {product.stock_quantity <= 0 && (
                        <span className="absolute top-3 left-3 px-2 py-1 bg-red-500 text-white font-bold text-[10px] rounded uppercase">
                          Out of Stock
                        </span>
                      )}
                      {product.stock_quantity > 0 && product.stock_quantity <= product.low_stock_threshold && (
                        <span className="absolute top-3 left-3 px-2 py-1 bg-[#F39C12] text-slate-900 font-bold text-[10px] rounded uppercase">
                          Low Stock
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="p-5 space-y-2">
                      <span className="text-[10px] font-bold uppercase text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
                        {product.category?.name || 'Stationery'}
                      </span>
                      <h3 className="font-bold text-gray-800 line-clamp-1 group-hover:text-[#1B4F72] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-gray-400 line-clamp-2">{product.description}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-5 pb-5 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-black text-[#1B4F72]">
                        KES {product.price.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-gray-400 block -mt-1 font-semibold">
                        per {product.unit || 'piece'}
                      </span>
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="px-4 py-2 bg-gray-50 hover:bg-[#EAF4FB] hover:text-[#1B4F72] text-gray-700 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" /> View Info
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
