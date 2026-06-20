import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import fs from 'fs'
import path from 'path'
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  AlertTriangle,
  Users,
  Truck,
  ArrowLeft,
  Briefcase
} from 'lucide-react'

const CONFIG_PATH = path.join(process.cwd(), 'lib', 'admin-config.json')

function getStoredPassword(): string {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = fs.readFileSync(CONFIG_PATH, 'utf-8')
      const config = JSON.parse(data)
      if (config && typeof config.password === 'string') {
        return config.password
      }
    }
  } catch (err) {
    console.error('Error reading admin password config:', err)
  }
  return 'MalixKK' // Default fallback password
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = cookies()
  const adminPasswordCookie = cookieStore.get('admin_password')?.value
  const allowedPassword = getStoredPassword()

  if (adminPasswordCookie !== allowedPassword) {
    redirect('/admin/login')
  }
  const sidebarLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/admin/products', icon: Package },
    { name: 'Services', href: '/admin/services', icon: Briefcase },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { name: 'Inventory & Alerts', href: '/admin/inventory', icon: AlertTriangle },
    { name: 'Customers', href: '/admin/customers', icon: Users },
    { name: 'Delivery Zones', href: '/admin/delivery', icon: Truck },
    { name: 'Managers', href: '/admin/managers', icon: Settings },
  ]

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-[#1B4F72] text-white flex flex-col justify-between shrink-0">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          {/* Admin Header Title */}
          <div className="flex items-center px-6 mb-6">
            <span className="text-lg font-black tracking-tight uppercase">
              Milax <span className="text-[#F39C12]">Admin</span>
            </span>
          </div>

          {/* Links list */}
          <nav className="flex-1 px-4 space-y-1">
            {sidebarLinks.map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-250 hover:bg-[#153e5a] hover:text-white transition-all group"
                >
                  <Icon className="w-5 h-5 text-gray-400 group-hover:text-[#F39C12] transition-colors" />
                  {link.name}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Back to storefront link */}
        <div className="p-4 border-t border-blue-900/30">
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 bg-[#153e5a] hover:bg-[#0f2e43] text-xs font-bold rounded-lg text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#F39C12]" /> Storefront Home
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
          <h2 className="text-sm font-bold text-gray-400 tracking-wider uppercase">
            Control Panel
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full uppercase">
              Administrator Access
            </span>
          </div>
        </header>

        {/* Content Page body */}
        <main className="flex-grow overflow-y-auto p-8 bg-gray-50">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
