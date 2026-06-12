'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'
import { X, ShoppingBag, Plus, Minus, Trash2 } from 'lucide-react'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const router = useRouter()
  const { items, removeItem, updateQuantity, total } = useCartStore()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen) return null

  const handleCheckout = () => {
    onClose()
    router.push('/checkout')
  }

  const cartItems = mounted ? items : []
  const cartTotal = mounted ? total() : 0

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col animate-slide-in">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[#1B4F72]">
              <ShoppingBag className="w-6 h-6" />
              <h2 className="text-xl font-bold">Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              title="Close Shopping Cart"
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Cart Items list */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 bg-[#EAF4FB] text-[#1B4F72] rounded-full flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Your cart is empty</h3>
                  <p className="text-sm text-gray-500 mt-1">Add items from our catalog to get started.</p>
                </div>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#1B4F72] text-white font-semibold rounded-xl hover:bg-[#153e5a] transition-all"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 border border-gray-100 rounded-xl hover:border-gray-200 transition-all"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg bg-gray-50"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-50 text-[#1B4F72] flex items-center justify-center rounded-lg font-bold text-xs">
                      {item.type === 'service' ? 'Service' : 'Product'}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-800 truncate">{item.name}</h4>
                    <p className="text-sm text-[#1B4F72] font-semibold mt-0.5">
                      KES {item.price.toLocaleString()}
                    </p>
                    {item.specifications && Object.keys(item.specifications).length > 0 && (
                      <p className="text-[11px] text-gray-400 mt-1 line-clamp-1">
                        {Object.entries(item.specifications)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => removeItem(item.id)}
                      title="Remove item"
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        title="Decrease quantity"
                        className="p-1 hover:bg-gray-100 transition-colors text-gray-500"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-gray-700 min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        title="Increase quantity"
                        className="p-1 hover:bg-gray-100 transition-colors text-gray-500"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer summary */}
          {cartItems.length > 0 && (
            <div className="border-t border-gray-100 p-6 space-y-4 bg-gray-50">
              <div className="flex items-center justify-between text-base font-bold text-gray-900">
                <span>Subtotal</span>
                <span>KES {cartTotal.toLocaleString()}</span>
              </div>
              <p className="text-xs text-gray-500">
                Delivery and taxes are calculated at checkout.
              </p>
              <div className="space-y-2">
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl transition-all shadow-md shadow-blue-900/10 flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                </button>
                <button
                  onClick={onClose}
                  className="w-full py-2.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition-all text-center text-sm"
                >
                  Keep Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
