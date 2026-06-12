'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { generateReceipt } from '@/lib/pdf/receipt'
import { ChevronLeft, FileDown, Calendar, Truck, CreditCard, Clock, FileText, CheckCircle } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

// Mock order fallback details
const fallbackOrder = {
  id: '1',
  order_number: 'ORD-20260001',
  created_at: '2026-06-05T10:15:30Z',
  customer_name: 'Jane Doe',
  customer_email: 'jane@example.com',
  customer_phone: '0712345678',
  status: 'processing', // pending, confirmed, processing, ready, dispatched, delivered, cancelled
  subtotal: 1350,
  delivery_fee: 100,
  total: 1450,
  delivery_address: 'Town Centre Plaza, Ground Floor, Room 5',
  delivery_notes: 'Leave with security if not in',
  payment_method: 'cash_on_delivery',
  payment_status: 'pending',
  notes: 'Urgent office delivery',
  delivery_zone: { name: 'CBD / Town Centre' },
  order_items: [
    { id: 'item1', name: 'Premium A4 Copy Paper', quantity: 2, unit_price: 650, total_price: 1300, item_type: 'product', specifications: null },
    { id: 'item2', name: 'Normal Printing (A4, BW)', quantity: 1, unit_price: 50, total_price: 50, item_type: 'service', specifications: { pagesCount: 10, colorMode: 'BW', paperSize: 'A4' } }
  ]
}

export default function OrderDetailPage() {
  const router = useRouter()
  const params = useParams()
  const orderId = params.id as string
  const supabase = createClient()

  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrderDetails() {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, delivery_zone:delivery_zones(*), order_items(*)')
          .eq('id', orderId)
          .single()

        if (error || !data) {
          // Check if it's our fallback
          if (orderId === '1' || orderId === '2') {
            setOrder({ ...fallbackOrder, id: orderId, order_number: orderId === '1' ? 'ORD-20260001' : 'ORD-20260002', status: orderId === '1' ? 'delivered' : 'processing' })
          } else {
            // Fallback for new orders
            // Let's query recently created orders to see if we can find it
            const { data: recentOrder } = await supabase
              .from('orders')
              .select('*, delivery_zone:delivery_zones(*), order_items(*)')
              .eq('id', orderId)
              .single()
            if (recentOrder) {
              setOrder(recentOrder)
            } else {
              setOrder(fallbackOrder)
            }
          }
        } else {
          setOrder(data)
        }
      } catch {
        setOrder(fallbackOrder)
      } finally {
        setLoading(false)
      }
    }

    if (orderId) fetchOrderDetails()
  }, [orderId])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B4F72]"></div>
      </div>
    )
  }

  if (!order) return null

  // Timeline tracker calculations
  const statuses = ['pending', 'confirmed', 'processing', 'dispatched', 'delivered']
  const statusLabels = {
    pending: 'Order Placed',
    confirmed: 'Confirmed',
    processing: 'Processing',
    dispatched: 'Out for Delivery',
    delivered: 'Delivered',
    ready: 'Ready for Pickup',
    cancelled: 'Cancelled'
  }

  const getStatusIndex = (currentStatus: string) => {
    // Treat ready same as processing/dispatched for index
    if (currentStatus === 'ready') return 3
    if (currentStatus === 'cancelled') return -1
    return statuses.indexOf(currentStatus)
  }

  const currentStep = getStatusIndex(order.status)

  const handleDownloadReceipt = () => {
    try {
      const receiptBlob = generateReceipt(order)
      const downloadUrl = URL.createObjectURL(receiptBlob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `Receipt-${order.order_number}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success('Receipt generated successfully!')
    } catch (err) {
      console.error(err)
      toast.error('Failed to generate receipt PDF')
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Toaster position="top-right" />

      {/* Header Back button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-[#1B4F72] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to My Orders
        </Link>

        <button
          onClick={handleDownloadReceipt}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EAF4FB] hover:bg-sky-200 text-[#1B4F72] rounded-xl text-xs font-bold transition-all border border-sky-100"
        >
          <FileDown className="w-4 h-4" /> Download PDF Receipt
        </button>
      </div>

      {/* Main Panel grid */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-10">
        {/* Order Meta details header */}
        <div className="border-b border-gray-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase text-gray-400">Order Reference</span>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">{order.order_number}</h2>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4 text-[#F39C12]" />
              <span>
                Placed on:{' '}
                {new Date(order.created_at).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Live Timeline status tracker */}
        {order.status === 'cancelled' ? (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center text-red-800 space-y-2">
            <h4 className="font-bold text-base">This order has been cancelled</h4>
            <p className="text-xs text-red-600 leading-normal max-w-md mx-auto">
              If you have any questions regarding refunds or re-ordering, please reach out to customer support at support@milaxenterprises.com.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <h3 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Order Progress</h3>
            
            {/* Visual steps */}
            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-0 pt-2 pb-4">
              {/* Connecting line (Desktop only) */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-100 hidden sm:block z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#1B4F72] hidden sm:block transition-all duration-500 z-0"
                style={{ width: `${(Math.max(0, currentStep) / (statuses.length - 1)) * 100}%` }}
              />

              {statuses.map((step, idx) => {
                const isCompleted = idx <= currentStep
                const isActive = idx === currentStep

                return (
                  <div key={step} className="flex sm:flex-col items-center gap-3 sm:gap-2.5 z-10 w-full sm:w-auto">
                    {/* Circle icon */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        isCompleted
                          ? 'bg-[#1B4F72] border-[#1B4F72] text-white shadow-md shadow-blue-900/10'
                          : 'bg-white border-gray-200 text-gray-400'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <span className="text-xs font-bold font-sans">{idx + 1}</span>
                      )}
                    </div>

                    {/* Step label details */}
                    <div className="text-left sm:text-center">
                      <span
                        className={`text-xs font-bold block ${
                          isActive
                            ? 'text-[#1B4F72]'
                            : isCompleted
                            ? 'text-gray-750'
                            : 'text-gray-400'
                        }`}
                      >
                        {statusLabels[step as keyof typeof statusLabels]}
                      </span>
                      {isActive && (
                        <span className="text-[10px] text-[#F39C12] font-semibold animate-pulse block">
                          Current status
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Order details columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-gray-100">
          {/* Shipping detail */}
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#1B4F72]" /> Delivery Details
            </h4>
            <div className="space-y-1.5 text-sm text-gray-650">
              <p className="font-bold text-gray-800">{order.customer_name}</p>
              <p>Zone: {order.delivery_zone?.name || 'Local Shipping'}</p>
              <p className="leading-relaxed">Address: {order.delivery_address}</p>
              {order.delivery_notes && (
                <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg mt-2 border border-amber-100">
                  Notes: {order.delivery_notes}
                </p>
              )}
            </div>
          </div>

          {/* Payment detail */}
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#1B4F72]" /> Payment Information
            </h4>
            <div className="space-y-1.5 text-sm text-gray-650">
              <p className="font-bold text-gray-800 capitalize">
                Method: {order.payment_method.replace(/_/g, ' ')}
              </p>
              <p className="flex items-center gap-2">
                Status:{' '}
                <span
                  className={`text-xs font-bold uppercase ${
                    order.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'
                  }`}
                >
                  {order.payment_status}
                </span>
              </p>
              {order.notes && (
                <p className="text-xs text-gray-500 italic mt-2 border-l-2 border-gray-200 pl-2">
                  Customer note: &ldquo;{order.notes}&rdquo;
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Items Listing table */}
        <div className="space-y-4 pt-6 border-t border-gray-100">
          <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-[#1B4F72]" /> Ordered Items
          </h4>

          <div className="border border-gray-100 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-center">Qty</th>
                  <th className="px-5 py-3 text-right">Unit Cost</th>
                  <th className="px-5 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {order.order_items?.map((item: any) => (
                  <tr key={item.id}>
                    <td className="px-5 py-4">
                      <div>
                        <span className="font-bold text-gray-850 block">{item.name}</span>
                        {item.specifications && Object.keys(item.specifications).length > 0 && (
                          <div className="text-[10px] text-gray-400 mt-1 space-y-0.5 bg-gray-50 p-2 rounded-lg max-w-xs">
                            {Object.entries(item.specifications)
                              .filter(([k]) => k !== 'fileUrl')
                              .map(([k, v]) => (
                                <p key={k}>
                                  <span className="font-semibold capitalize">{k}:</span> {String(v)}
                                </p>
                              ))}
                            {item.uploaded_file_url && (
                              <p className="text-blue-900 font-semibold truncate mt-1">
                                File:{' '}
                                <a
                                  href={item.uploaded_file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline hover:text-blue-700"
                                >
                                  Click to view design file
                                </a>
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-gray-700">{item.quantity}</td>
                    <td className="px-5 py-4 text-right font-medium text-gray-500">
                      KES {Number(item.unit_price).toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-right font-black text-[#1B4F72]">
                      KES {Number(item.total_price).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pricing calculations breakdown */}
          <div className="pt-4 flex flex-col items-end text-sm space-y-2 max-w-xs ml-auto">
            <div className="flex justify-between w-full text-gray-500">
              <span>Items Subtotal:</span>
              <span className="font-semibold text-gray-800">KES {Number(order.subtotal).toLocaleString()}</span>
            </div>
            <div className="flex justify-between w-full text-gray-500">
              <span>Delivery Charge:</span>
              <span className="font-semibold text-gray-800">KES {Number(order.delivery_fee).toLocaleString()}</span>
            </div>
            <div className="flex justify-between w-full text-gray-900 border-t border-gray-200 pt-3">
              <span className="font-bold">Grand Total:</span>
              <span className="font-black text-lg text-[#1B4F72]">
                KES {Number(order.total).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
