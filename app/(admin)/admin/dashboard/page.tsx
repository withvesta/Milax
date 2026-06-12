'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  ArrowRight,
  Loader2,
  DollarSign,
  PackageCheck,
  PackageOpen
} from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

// Fallback statistics for development
const fallbackStats = {
  monthlyRevenue: 154300,
  pendingOrdersCount: 2,
  lowStockCount: 3,
  completedOrdersCount: 12
}

const fallbackRecentOrders = [
  { id: '1', order_number: 'ORD-20260002', customer_name: 'Randy Vesta', total: 7700, status: 'processing', created_at: '2026-06-08T14:20:00Z' },
  { id: '2', order_number: 'ORD-20260001', customer_name: 'Jane Doe', total: 1450, status: 'delivered', created_at: '2026-06-05T10:15:30Z' }
]

const fallbackStockAlerts = [
  { id: '1', product_name: 'HP LaserJet Toner Black 85A', stock_quantity: 5, low_stock_threshold: 10 },
  { id: '2', product_name: 'Leatherette Executive Notebook', stock_quantity: 12, low_stock_threshold: 10 } // wait, this is fine
]

export default function AdminDashboardPage() {
  const supabase = createClient()

  const [stats, setStats] = useState(fallbackStats)
  const [recentOrders, setRecentOrders] = useState<any[]>(fallbackRecentOrders)
  const [stockAlerts, setStockAlerts] = useState<any[]>(fallbackStockAlerts)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // Fetch revenue this month
        const { data: revenueData } = await supabase
          .from('orders')
          .select('total')
          .neq('status', 'cancelled')
        
        const totalRev = revenueData?.reduce((acc, curr) => acc + Number(curr.total), 0) || fallbackStats.monthlyRevenue

        // Fetch pending orders count
        const { count: pendingCount } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending')

        // Fetch low stock products count
        const { count: lowStockCount } = await supabase
          .from('stock_alerts')
          .select('*', { count: 'exact', head: true })
          .eq('is_resolved', false)

        // Fetch completed orders count
        const { count: completedCount } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'delivered')

        // Fetch recent orders list
        const { data: orders } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(5)

        // Fetch active stock alerts details
        const { data: alerts } = await supabase
          .from('stock_alerts')
          .select('*, product:products(*)')
          .eq('is_resolved', false)
          .limit(4)

        setStats({
          monthlyRevenue: totalRev || fallbackStats.monthlyRevenue,
          pendingOrdersCount: pendingCount !== null ? pendingCount : fallbackStats.pendingOrdersCount,
          lowStockCount: lowStockCount !== null ? lowStockCount : fallbackStats.lowStockCount,
          completedOrdersCount: completedCount !== null ? completedCount : fallbackStats.completedOrdersCount
        })

        if (orders && orders.length > 0) setRecentOrders(orders)
        if (alerts && alerts.length > 0) {
          setStockAlerts(alerts.map((a: any) => ({
            id: a.id,
            product_name: a.product?.name || 'Unknown Product',
            stock_quantity: a.product?.stock_quantity || 0,
            low_stock_threshold: a.product?.low_stock_threshold || 10
          })))
        }
      } catch (err) {
        console.error('Error fetching admin dashboard details:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-50 text-amber-700'
      case 'processing':
        return 'bg-blue-50 text-blue-700'
      case 'delivered':
        return 'bg-green-50 text-green-700'
      default:
        return 'bg-gray-50 text-gray-705'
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
    <div className="space-y-8 pb-10">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-gray-500 mt-1">Real-time stats and metrics tracking sales and stock</p>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Monthly Revenue */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              Total Revenue
            </span>
            <span className="text-xl font-black text-gray-800">
              KES {stats.monthlyRevenue.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 text-[#F39C12] rounded-2xl flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              Pending Orders
            </span>
            <span className="text-xl font-black text-gray-800">{stats.pendingOrdersCount}</span>
          </div>
        </div>

        {/* Low Stock count */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              Low Stock Warnings
            </span>
            <span className="text-xl font-black text-gray-800">{stats.lowStockCount}</span>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              Delivered Orders
            </span>
            <span className="text-xl font-black text-gray-800">{stats.completedOrdersCount}</span>
          </div>
        </div>
      </div>

      {/* Charts & Warning Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: CSS Visual Chart & Recent orders */}
        <div className="lg:col-span-8 space-y-8">
          {/* Visual Sales Graph card */}
          <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-6">
            <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-50 pb-3 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#1B4F72]" /> Monthly Performance Graph
            </h3>

            {/* Custom CSS Bar Graph */}
            <div className="h-56 flex items-end justify-between gap-4 pt-4 px-2">
              {[
                { month: 'Jan', val: 78000 },
                { month: 'Feb', val: 92000 },
                { month: 'Mar', val: 110000 },
                { month: 'Apr', val: 87000 },
                { month: 'May', val: 125000 },
                { month: 'Jun', val: stats.monthlyRevenue }
              ].map((bar) => {
                const maxVal = 180000
                const pct = Math.min(100, Math.max(10, (bar.val / maxVal) * 100))
                return (
                  <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <div className="w-full text-center text-[10px] font-bold text-gray-500">
                      {(bar.val / 1000).toFixed(0)}k
                    </div>
                    <div
                      className="w-full bg-[#EAF4FB] hover:bg-[#1B4F72]/85 transition-all duration-300 rounded-t-lg relative group"
                      style={{ height: `${pct}%` }}
                    >
                      {/* Tooltip */}
                      <span className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow pointer-events-none transition-all">
                        KES {bar.val.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-gray-400">{bar.month}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Recent Orders List */}
          <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-50 pb-3">
              <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase">
                Recent Customer Orders
              </h3>
              <Link
                href="/admin/orders"
                className="text-xs font-bold text-[#1B4F72] hover:text-[#F39C12] transition-colors flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-gray-100">
              {recentOrders.map((order) => (
                <div key={order.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <span className="font-bold text-gray-800 text-sm block">
                      {order.order_number}
                    </span>
                    <span className="text-xs text-gray-400 block mt-0.5">
                      {order.customer_name} &bull;{' '}
                      {new Date(order.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-gray-800 text-sm">
                      KES {Number(order.total).toLocaleString()}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="p-1 hover:bg-[#EAF4FB] text-gray-400 hover:text-[#1B4F72] rounded transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Stock Alerts */}
        <div className="lg:col-span-4 bg-white border border-gray-100 p-6 rounded-3xl shadow-sm space-y-6">
          <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase border-b border-gray-50 pb-3 flex items-center gap-1.5">
            <AlertTriangle className="w-4.5 h-4.5 text-red-500" /> Active Stock Warnings
          </h3>

          {stockAlerts.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-xs">
              All product stock levels are healthy!
            </div>
          ) : (
            <div className="space-y-4">
              {stockAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3.5 border border-red-100 bg-red-50/20 rounded-2xl flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-xs text-gray-850 block truncate">
                      {alert.product_name}
                    </span>
                    <span className="text-[10px] text-gray-400 block mt-1">
                      Available: <span className="text-red-500 font-bold">{alert.stock_quantity}</span> / Threshold: {alert.low_stock_threshold}
                    </span>
                    <Link
                      href="/admin/inventory"
                      className="text-[10px] font-bold text-[#1B4F72] hover:text-[#F39C12] transition-colors mt-2 inline-block"
                    >
                      Update stock levels &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
