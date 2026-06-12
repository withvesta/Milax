'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/lib/store/cart'
import { ShoppingBag, Truck, CreditCard, ChevronRight, Loader2 } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

const fallbackZones = [
  { id: '1', name: 'CBD / Town Centre', fee: 100, estimated_days: 1 },
  { id: '2', name: 'Suburbs', fee: 200, estimated_days: 1 },
  { id: '3', name: 'Outskirts', fee: 350, estimated_days: 2 },
  { id: '4', name: 'Upcountry', fee: 500, estimated_days: 3 }
]

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { items, total, clearCart } = useCartStore()

  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(false)

  // Delivery zones from database
  const [zones, setZones] = useState<any[]>(fallbackZones)
  const [selectedZone, setSelectedZone] = useState<any>(fallbackZones[0])

  // Checkout form details
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery')

  useEffect(() => {
    setMounted(true)

    // Fetch delivery zones
    async function fetchZones() {
      try {
        const { data } = await supabase
          .from('delivery_zones')
          .select('*')
          .eq('is_active', true)
        if (data && data.length > 0) {
          setZones(data)
          setSelectedZone(data[0])
        }
      } catch {}
    }

    // Fetch user profile info
    async function fetchUserProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setEmail(user.email ?? '')
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (profile) {
          setFullName(profile.full_name ?? '')
          setPhone(profile.phone ?? '')
        }
      }
    }

    fetchZones()
    fetchUserProfile()
  }, [])

  const cartItems = mounted ? items : []
  const cartSubtotal = mounted ? total() : 0
  const deliveryFee = selectedZone ? Number(selectedZone.fee) : 0
  const cartTotal = cartSubtotal + deliveryFee

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cartItems.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('You must be logged in to complete checkout.')
        setLoading(false)
        return
      }

      // Call create order endpoint
      const orderPayload = {
        customer_id: user.id,
        customer_name: fullName,
        customer_email: email,
        customer_phone: phone,
        delivery_zone_id: selectedZone.id,
        delivery_address: address,
        delivery_notes: deliveryNotes,
        payment_method: paymentMethod,
        subtotal: cartSubtotal,
        delivery_fee: deliveryFee,
        total: cartTotal,
        notes: notes,
        items: cartItems.map((item) => ({
          item_type: item.type,
          product_id: item.type === 'product' ? item.id : null,
          service_id: item.type === 'service' ? item.service_id : null,
          name: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
          specifications: item.specifications || null,
          uploaded_file_url: item.specifications?.fileUrl || null
        }))
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to place order')
      }

      clearCart()
      toast.success('Order placed successfully!')
      router.push(`/orders/${result.orderId}`)
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'An error occurred while placing your order.')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0 && mounted) {
    router.push('/cart')
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Toaster position="top-right" />

      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h1>
        <p className="text-sm text-gray-500 mt-1">Complete your order details and delivery info</p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Panel */}
        <div className="lg:col-span-8 space-y-6">
          {/* Customer Details section */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-50 pb-3 flex items-center gap-2">
              <span className="w-5 h-5 bg-[#EAF4FB] text-[#1B4F72] rounded-full flex items-center justify-center text-xs font-bold font-sans">
                1
              </span>{' '}
              Customer Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  title="Full Name"
                  placeholder="e.g. Jane Doe"
                  className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  title="Phone Number"
                  placeholder="e.g. 0712345678"
                  className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                />
              </div>
            </div>
          </div>

          {/* Shipping / Delivery section */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-6">
            <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-50 pb-3 flex items-center gap-2">
              <span className="w-5 h-5 bg-[#EAF4FB] text-[#1B4F72] rounded-full flex items-center justify-center text-xs font-bold font-sans">
                2
              </span>{' '}
              Delivery & Location
            </h3>

            <div className="space-y-4">
              {/* Delivery Zone Pills selector */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Select Delivery Zone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {zones.map((zone) => (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZone(zone)}
                      className={`p-4 rounded-xl border text-left flex flex-col justify-between h-24 transition-all ${
                        selectedZone?.id === zone.id
                          ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72] shadow-sm'
                          : 'bg-white border-gray-200 text-gray-650 hover:bg-gray-50'
                      }`}
                    >
                      <span className="font-bold text-xs line-clamp-1">{zone.name}</span>
                      <div>
                        <span className="text-[10px] text-gray-400 block font-semibold">
                          Est: {zone.estimated_days} day(s)
                        </span>
                        <span className="text-sm font-black mt-0.5 block">
                          KES {Number(zone.fee)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Physical Address */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Delivery Address / Office Building
                </label>
                <textarea
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  title="Delivery Address"
                  placeholder="e.g. Town Centre Plaza, 3rd Floor, Room 305"
                  className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                />
              </div>

              {/* Delivery Notes */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Driver Instructions / Delivery Notes (Optional)
                </label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  title="Driver Instructions"
                  placeholder="e.g. Call before arrival, leave with receptionist"
                  className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl text-sm text-gray-750 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                />
              </div>
            </div>
          </div>

          {/* Payment Details section */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-50 pb-3 flex items-center gap-2">
              <span className="w-5 h-5 bg-[#EAF4FB] text-[#1B4F72] rounded-full flex items-center justify-center text-xs font-bold font-sans">
                3
              </span>{' '}
              Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { name: 'Cash on Delivery / MPesa Paybill', value: 'cash_on_delivery', desc: 'Pay when items arrive at your office.' },
                { name: 'Invoice / LPO (Approved Corporates)', value: 'lpo', desc: 'Invoice on 30-day payment contract terms.' }
              ].map((method) => (
                <div
                  key={method.value}
                  onClick={() => setPaymentMethod(method.value)}
                  className={`p-4 text-left border rounded-xl flex items-start gap-3 cursor-pointer transition-all ${
                    paymentMethod === method.value
                      ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72]'
                      : 'bg-white border-gray-200 text-gray-650 hover:bg-gray-50'
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={paymentMethod === method.value}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      setPaymentMethod(method.value)
                    }
                  }}
                >
                  <div className="mt-1 flex items-center justify-center shrink-0">
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      paymentMethod === method.value ? 'border-[#1B4F72]' : 'border-gray-300'
                    }`}>
                      {paymentMethod === method.value && (
                        <div className="w-2 h-2 rounded-full bg-[#1B4F72]" />
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="font-bold text-sm block">{method.name}</span>
                    <span className="text-[10px] text-gray-400 block mt-1 font-semibold leading-normal">
                      {method.desc}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Checkout Summary Panel */}
        <div className="lg:col-span-4 bg-gray-50 p-6 rounded-3xl border border-gray-100 space-y-6">
          <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-200 pb-3 flex items-center gap-2">
            <ShoppingBag className="w-4.5 h-4.5 text-[#1B4F72]" /> Order Summary
          </h3>

          {/* Mini-list of items */}
          <div className="space-y-3 max-h-48 overflow-y-auto divide-y divide-gray-150">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between items-center text-xs pt-2 first:pt-0">
                <div className="min-w-0 pr-4">
                  <span className="font-bold text-gray-800 line-clamp-1">{item.name}</span>
                  <span className="text-gray-400 block mt-0.5">Qty: {item.quantity}</span>
                </div>
                <span className="font-black text-gray-800 text-right shrink-0">
                  KES {(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing calculations */}
          <div className="space-y-3.5 border-t border-gray-200 pt-4 text-sm text-gray-650">
            <div className="flex justify-between items-center">
              <span>Items Subtotal</span>
              <span className="font-bold text-gray-800">KES {cartSubtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Delivery Fee ({selectedZone?.name})</span>
              <span className="font-bold text-gray-800">KES {deliveryFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-end border-t border-gray-200 pt-4 text-gray-900">
              <span className="font-bold text-base">Grand Total</span>
              <span className="font-black text-xl text-[#1B4F72]">
                KES {cartTotal.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl shadow-lg shadow-blue-900/10 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Place Order <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
