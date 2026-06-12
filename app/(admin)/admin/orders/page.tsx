'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ShoppingBag, Search, Eye, Calendar, Loader2, ArrowRight } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

const fallbackOrders = [
  { id: '1', order_number: 'ORD-20260002', customer_name: 'Randy Vesta', customer_email: 'randy@example.com', total: 7700, status: 'processing', created_at: '2026-06-08T14:20:00Z', payment_status: 'pending' },
  { id: '2', order_number: 'ORD-20260001', customer_name: 'Jane Doe', customer_email: 'jane@example.com', total: 1450, status: 'delivered', created_at: '2026-06-05T10:15:30Z', payment_status: 'paid' }
]

export default function AdminOrdersPage() {
  const supabase = createClient()

  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchOrders()

    // Realtime Order Subscription
    const channel = supabase
      .channel('admin-new-orders')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'orders'
      }, (payload) => {
        toast.success(`New Order Received: ${payload.new.order_number}!`, { duration: 5000 })
        fetchOrders()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      if (data && data.length > 0) {
        setOrders(data)
      } else {
        setOrders(fallbackOrders)
      }
    } catch {
      setOrders(fallbackOrders)
    } finally {
      setLoading(false)
    }
  }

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

  const tabs = [
    { label: 'All Orders', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Processing', value: 'processing' },
    { label: 'Out for Delivery / Ready', value: 'ready' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' }
  ]

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number.toLowerCase().includes(search.toLowerCase()) ||
      order.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      order.customer_email.toLowerCase().includes(search.toLowerCase())

    if (!matchesSearch) return false

    if (activeTab === 'all') return true
    if (activeTab === 'ready') return order.status === 'ready' || order.status === 'dispatched'
    return order.status === activeTab
  })

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1B4F72] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <Toaster position="top-right" />

      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Orders</h1>
        <p className="text-sm text-gray-500 mt-1">Review orders statuses, update fulfillment tracking, and inspect uploads</p>
      </div>

      {/* Filters: search + Tabs row */}
      <div className="bg-white p-5 border border-gray-100 rounded-3xl shadow-sm space-y-4">
        {/* Search */}
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search by Order #, Customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
          />
          <Search className="w-4.5 h-4.5 text-gray-400 absolute left-3 top-3.5" />
        </div>

        {/* Tab pills */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-50">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                activeTab === tab.value
                  ? 'bg-[#1B4F72] border-[#1B4F72] text-white font-bold'
                  : 'bg-white border-gray-205 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-gray-400 space-y-4">
            <ShoppingBag className="w-12 h-12 mx-auto text-gray-300" />
            <h3 className="font-bold text-gray-700">No orders found</h3>
            <p className="text-xs">There are no orders that match the selected tab filter or search parameters.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Order Number</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Fulfillment</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4 text-right">Total Amount</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-55/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-800">{order.order_number}</td>
                    <td className="px-6 py-4 text-gray-500 font-medium">
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-800 block">{order.customer_name}</span>
                      <span className="text-[10px] text-gray-400 font-semibold block">{order.customer_email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold uppercase ${order.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-[#1B4F72]">
                      KES {Number(order.total).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-[#EAF4FB] text-gray-750 hover:text-[#1B4F72] rounded-lg text-xs font-bold transition-all"
                      >
                        Fulfill <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
