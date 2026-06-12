'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart, Info } from 'lucide-react'

export default function CartPage() {
  const router = useRouter()
  const { items, removeItem, updateQuantity, clearCart, total } = useCartStore()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  const cartItems = mounted ? items : []
  const cartTotal = mounted ? total() : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Your Shopping Cart</h1>
        <p className="text-sm text-gray-500 mt-1">Review your stationery products and booked services</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 bg-[#EAF4FB] text-[#1B4F72] rounded-full mx-auto flex items-center justify-center">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Your cart is empty</h3>
            <p className="text-sm text-gray-500 mt-1">
              Add some products or configure services from our catalog to get started.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-block px-6 py-3 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl shadow-lg transition-all"
            >
              Start Shopping
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <span className="font-bold text-gray-700 text-sm">{cartItems.length} Item(s)</span>
              <button
                onClick={clearCart}
                className="text-xs font-bold text-red-500 hover:text-red-700 transition-colors uppercase tracking-wider"
              >
                Clear Cart
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {cartItems.map((item) => (
                <div key={item.id} className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 first:pt-0 last:pb-0">
                  {/* Item Description */}
                  <div className="flex items-start gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-xl bg-gray-50 border border-gray-100"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-50 text-[#1B4F72] flex items-center justify-center rounded-xl font-bold text-[10px] uppercase border border-gray-100">
                        {item.type === 'service' ? 'Service' : 'Product'}
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-[9px] font-bold uppercase text-gray-400 bg-gray-50 px-2 py-0.5 rounded">
                        {item.type === 'service' ? 'Service job' : 'Office Product'}
                      </span>
                      <h4 className="font-bold text-gray-800 text-base">{item.name}</h4>
                      {item.specifications && Object.keys(item.specifications).length > 0 && (() => {
                        const specs = item.specifications as any
                        return (
                          <div className="bg-gray-50 rounded-lg p-2.5 max-w-md">
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                              <Info className="w-3.5 h-3.5 text-[#1B4F72]" /> Specifications
                            </p>
                            <p className="text-xs text-gray-650 leading-normal">
                              {Object.entries(specs)
                                .filter(([k]) => k !== 'fileUrl' && k !== 'fileName')
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(', ')}
                            </p>
                            {specs.fileName && (
                              <p className="text-xs text-blue-900/80 font-semibold mt-1">
                                File: {String(specs.fileName)}
                              </p>
                            )}
                          </div>
                        )
                      })()}
                    </div>
                  </div>

                  {/* Quantity and Price */}
                  <div className="flex items-center justify-between sm:justify-end gap-8">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden shadow-sm">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-2 px-3 hover:bg-gray-100 transition-colors text-gray-500 font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 font-bold text-gray-800 text-sm min-w-[24px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-2 px-3 hover:bg-gray-100 transition-colors text-gray-500 font-bold"
                      >
                        +
                      </button>
                    </div>

                    {/* Subtotal cost */}
                    <div className="text-right min-w-[120px]">
                      <span className="text-base font-black text-[#1B4F72] block">
                        KES {(item.price * item.quantity).toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">
                        KES {item.price.toLocaleString()} each
                      </span>
                    </div>

                    {/* Trash Icon */}
                    <button
                      onClick={() => removeItem(item.id)}
                      title="Remove item"
                      className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-gray-50"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Checkout Card Summary */}
          <div className="lg:col-span-4 bg-gray-50 border border-gray-100 rounded-3xl p-6 space-y-6">
            <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-200 pb-3">
              Order Summary
            </h3>

            <div className="space-y-4 text-sm text-gray-650">
              <div className="flex justify-between items-center">
                <span>Items Subtotal</span>
                <span className="font-bold text-gray-800">KES {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Shipping / Delivery</span>
                <span className="text-gray-400 font-medium">Calculated next step</span>
              </div>
              <div className="flex justify-between items-end border-t border-gray-200 pt-4 text-gray-900">
                <span className="font-bold text-base">Grand Total</span>
                <span className="font-black text-xl text-[#1B4F72]">
                  KES {cartTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/checkout"
                className="w-full py-3.5 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl shadow-lg shadow-blue-900/10 transition-all flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
