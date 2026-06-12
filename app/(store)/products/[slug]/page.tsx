'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/lib/store/cart'
import { ChevronLeft, ShoppingCart, Check, Package, AlertCircle } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

// Fallback search by slug
const fallbackProducts = [
  { id: '1', name: 'Premium A4 Copy Paper', price: 650, slug: 'premium-a4-copy-paper', images: [], description: '80gsm high-speed photocopying paper. Engineered for high volume photocopying and laser printers. Acid-free for archival storage.', sku: 'PAP-A4-01', stock_quantity: 45, unit: 'ream' },
  { id: '2', name: 'Manilla Envelopes A4 (Pack of 50)', price: 400, slug: 'manilla-envelopes-a4', images: [], description: 'Heavy-duty brown pocket envelopes. Ideal for mailing catalogs, documents, or reports without bending them. Clean peel & seal adhesive.', sku: 'ENV-M4-50', stock_quantity: 30, unit: 'packet' },
  { id: '3', name: 'Leatherette Executive Notebook', price: 950, slug: 'leatherette-notebook', images: [], description: 'Ruled diary notebook with premium leatherette hardcover. Includes ribbon page marker, lay-flat thread binding, and smooth acid-free paper.', sku: 'NOT-LE-09', stock_quantity: 12, unit: 'piece' },
  { id: '4', name: 'HP LaserJet Toner Black 85A', price: 7500, slug: 'hp-laserjet-toner-85a', images: [], description: 'High-yield black toner cartridge. Get professional print quality on documents. Outstanding reliability saves time and reduces waste.', sku: 'TON-HP-85A', stock_quantity: 5, unit: 'piece' },
  { id: '5', name: 'Standard Office Stapler Medium', price: 350, slug: 'standard-office-stapler', images: [], description: 'Durable steel construction desktop stapler with rubber base padding to prevent slipping. Holds a full strip of standard 26/6 staples.', sku: 'SUP-ST-05', stock_quantity: 22, unit: 'piece' },
  { id: '6', name: 'Clear Plastic Paper Sleeves (100pcs)', price: 450, slug: 'clear-paper-sleeves-100', images: [], description: 'A4 size pocket protector sheet protectors. Clear top loading sheets that keep your papers clean and organized.', sku: 'SLV-A4-100', stock_quantity: 18, unit: 'packet' }
]

export default function ProductDetailPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const supabase = createClient()
  const addItem = useCartStore((state) => state.addItem)

  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    async function fetchProduct() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('slug', slug)
          .single()

        if (error || !data) {
          // Try to look up in fallback
          const fallback = fallbackProducts.find((p) => p.slug === slug)
          if (fallback) {
            setProduct(fallback)
          } else {
            router.push('/products')
          }
        } else {
          setProduct(data)
        }
      } catch {
        const fallback = fallbackProducts.find((p) => p.slug === slug)
        if (fallback) setProduct(fallback)
      } finally {
        setLoading(false)
      }
    }

    if (slug) fetchProduct()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B4F72]"></div>
      </div>
    )
  }

  if (!product) return null

  const handleAddToCart = () => {
    if (product.stock_quantity <= 0) {
      toast.error('This item is currently out of stock')
      return
    }

    setAdding(true)
    addItem({
      id: product.id,
      type: 'product',
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.images?.[0] || null,
    })

    setTimeout(() => {
      setAdding(false)
      toast.success(`${product.name} added to cart!`)
    }, 400)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Toaster position="top-right" />

      {/* Back button */}
      <div>
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-[#1B4F72] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>

      {/* Detail Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        {/* Left Side: Product Image */}
        <div className="w-full bg-gray-50 rounded-2xl flex items-center justify-center p-8 border border-gray-100 min-h-[350px] relative">
          {product.images && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="max-h-[320px] object-contain rounded-lg shadow-sm"
            />
          ) : (
            <Package className="w-24 h-24 text-[#1B4F72]/15" />
          )}

          {product.stock_quantity <= 0 && (
            <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded uppercase flex items-center gap-1 shadow-sm">
              <AlertCircle className="w-4 h-4" /> Out of stock
            </div>
          )}
        </div>

        {/* Right Side: Product Details */}
        <div className="flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase text-[#1B4F72] bg-[#EAF4FB] px-3 py-1 rounded-md">
                {product.category?.name || 'Office Supplies'}
              </span>
              {product.sku && (
                <span className="text-xs text-gray-400 font-semibold">SKU: {product.sku}</span>
              )}
            </div>

            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            <div className="pt-2 flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#1B4F72]">
                KES {product.price.toLocaleString()}
              </span>
              <span className="text-sm text-gray-400 font-semibold">per {product.unit || 'piece'}</span>
            </div>

            <p className="text-sm text-gray-500 leading-relaxed pt-2">{product.description}</p>
          </div>

          <div className="space-y-6 pt-6 border-t border-gray-100">
            {/* Quantity controls */}
            {product.stock_quantity > 0 ? (
              <div className="space-y-3">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Select Quantity
                </span>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden shadow-sm">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3.5 py-2 hover:bg-gray-100 transition-colors font-bold text-gray-500"
                    >
                      -
                    </button>
                    <span className="px-4 font-bold text-gray-800 text-sm min-w-[32px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                      className="px-3.5 py-2 hover:bg-gray-100 transition-colors font-bold text-gray-500"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-gray-500 font-medium">
                    {product.stock_quantity} units available in stock
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-red-800">Temporarily Unavailable</h4>
                  <p className="text-xs text-red-600 mt-0.5">
                    We are currently restocking this item. Please check back later.
                  </p>
                </div>
              </div>
            )}

            {/* CTA action buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock_quantity <= 0 || adding}
                className="flex-1 py-4 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl shadow-lg shadow-blue-900/10 focus:outline-none transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {adding ? (
                  <>
                    <Check className="w-5 h-5" /> Added!
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-5 h-5" /> Add to Cart
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
