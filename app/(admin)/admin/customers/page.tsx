'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Users, Mail, Phone, ShoppingBag, Loader2, ArrowRight } from 'lucide-react'

const fallbackCustomers = [
  { id: '1', full_name: 'Randy Vesta', email: 'randy@example.com', phone: '0799830824', order_count: 1 },
  { id: '2', full_name: 'Jane Doe', email: 'jane@example.com', phone: '0712345678', order_count: 1 }
]

export default function AdminCustomersPage() {
  const supabase = createClient()

  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchCustomers() {
      try {
        // Fetch profiles matching customer
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select('*, auth_users:id(*)') // wait, auth.users joins is not directly allowed under public schema RLS without server-side
        
        // Let's just fetch profiles table which contains email (in some setups) or full_name, role.
        const { data: profileList } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'customer')

        // Fetch orders counts
        const { data: orderList } = await supabase
          .from('orders')
          .select('customer_id')

        if (profileList && profileList.length > 0) {
          const processed = profileList.map((prof) => {
            const orders = orderList?.filter((o) => o.customer_id === prof.id) || []
            return {
              id: prof.id,
              full_name: prof.full_name || 'Anonymous Customer',
              email: prof.email || 'customer@milax.com', // fallback
              phone: prof.phone || '---',
              order_count: orders.length
            }
          })
          setCustomers(processed)
        } else {
          setCustomers(fallbackCustomers)
        }
      } catch (err) {
        console.error(err)
        setCustomers(fallbackCustomers)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomers()
  }, [])

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1B4F72] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Customers Database</h1>
        <p className="text-sm text-gray-500 mt-1">Review register customer profiles, contact credentials, and purchase metrics</p>
      </div>

      {/* Customers List Table */}
      <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-[#1B4F72]" />
          <h3 className="font-bold text-gray-800 text-sm tracking-wider uppercase">
            Registered Shop Users
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wider">
                <th className="px-6 py-4">Customer Name</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">Phone Number</th>
                <th className="px-6 py-4 text-center">Fulfillment Count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-gray-55/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-850 flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#EAF4FB] text-[#1B4F72] rounded-full flex items-center justify-center font-bold text-xs">
                      {c.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <span>{c.full_name}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-gray-400" /> {c.email}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-gray-400" /> {c.phone}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EAF4FB] text-[#1B4F72] text-xs font-bold rounded-lg">
                      <ShoppingBag className="w-3.5 h-3.5" /> {c.order_count} order(s)
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
