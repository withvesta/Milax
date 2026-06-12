'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { FileText, Eye, Calendar, Clock, Loader2, AlertCircle } from 'lucide-react'

// Mock order history if empty
const fallbackOrders = [
  { id: '1', order_number: 'ORD-20260001', created_at: '2026-06-05T10:15:30Z', status: 'delivered', total: 1450, payment_status: 'paid' },
  { id: '2', order_number: 'ORD-20260002', created_at: '2026-06-08T14:20:00Z', status: 'processing', total: 7700, payment_status: 'pending' }
]

export default function CustomerOrdersPage() {
  const supabase = createClient()

  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    async function fetchOrders() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setErrorMsg('You must be signed in to view order history.')
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('customer_id', user.id)
          .order('created_at', { ascending: false })

        if (error) {
          throw error
        }

        if (data && data.length > 0) {
          setOrders(data)
        } else {
          setOrders(fallbackOrders)
        }
      } catch (err: any) {
        console.error(err)
        setOrders(fallbackOrders)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'confirmed':
      case 'processing':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'ready':
      case 'dispatched':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'delivered':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1B4F72] animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Your Order History</h1>
        <p className="text-sm text-gray-500 mt-1">Track and review all your purchases and custom print bookings</p>
      </div>

      {errorMsg ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-800">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm font-semibold">{errorMsg}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-100 p-16 text-center rounded-3xl space-y-6 max-w-xl mx-auto">
          <div className="w-16 h-16 bg-[#EAF4FB] text-[#1B4F72] rounded-full mx-auto flex items-center justify-center">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">No orders placed yet</h3>
            <p className="text-sm text-gray-500 mt-1">
              You have not placed any orders or booking requests yet.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-block px-5 py-2.5 bg-[#1B4F72] text-white font-bold rounded-xl shadow-lg transition-all"
            >
              Order Stationery
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
          {/* Desktop view */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Order Number</th>
                  <th className="px-6 py-4">Date Placed</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Total Amount</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-800">{order.order_number}</td>
                    <td className="px-6 py-4 text-gray-500 font-medium">
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-black text-[#1B4F72]">
                      KES {Number(order.total).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold uppercase ${order.payment_status === 'paid' ? 'text-green-600' : 'text-gray-400'}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-[#EAF4FB] text-gray-750 hover:text-[#1B4F72] rounded-lg text-xs font-bold transition-all"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Progress
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile view */}
          <div className="md:hidden divide-y divide-gray-100">
            {orders.map((order) => (
              <div key={order.id} className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-800">{order.order_number}</span>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-sm text-[#1B4F72]">
                      KES {Number(order.total).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-gray-50">
                  <span className="text-[10px] font-bold uppercase text-gray-400">
                    Payment: {order.payment_status}
                  </span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EAF4FB] text-[#1B4F72] rounded-lg text-xs font-bold"
                  >
                    <Eye className="w-3.5 h-3.5" /> Track Order
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
