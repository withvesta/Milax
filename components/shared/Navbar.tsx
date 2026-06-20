'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/lib/store/cart'
import CartDrawer from './CartDrawer'
import { ShoppingCart, User, Menu, X, LogOut, LayoutDashboard, Briefcase, FileText, Home, Package, Settings } from 'lucide-react'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()
  
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const cartItems = useCartStore((state) => state.items)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
    
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email)
      } else {
        setProfile(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId: string, email?: string) => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      
      const isSystemAdmin = email && (
        email.endsWith('@milax.com') || 
        email === 'admin@milax.com' || 
        email === 'orodiblessings@gmail.com'
      )

      if (data) {
        if (isSystemAdmin) {
          setProfile({ ...data, role: 'admin' })
        } else {
          setProfile(data)
        }
      } else if (isSystemAdmin) {
        setProfile({ role: 'admin' })
      }
    } catch {
      if (email && (email.endsWith('@milax.com') || email === 'admin@milax.com' || email === 'orodiblessings@gmail.com')) {
        setProfile({ role: 'admin' })
      }
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    router.push('/auth/login')
    router.refresh()
  }

  const cartCount = mounted ? cartItems.reduce((acc, item) => acc + item.quantity, 0) : 0

  const navLinks = [
    { name: 'Products', href: '/products' },
    { name: 'Services', href: '/services' },
  ]

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#1B4F72] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-white">
                  MILAX<span className="text-[#F39C12]">ENTERPRISES</span>
                </span>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex space-x-8 text-sm font-semibold">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`transition-colors py-2 px-1 hover:text-[#F39C12] ${
                    pathname === link.href ? 'text-[#F39C12] border-b-2 border-[#F39C12]' : 'text-white'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Right Side Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Cart Button */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-white hover:text-[#F39C12] transition-colors focus:outline-none"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#F39C12] text-xs font-bold text-[#1A1A2E] ring-2 ring-[#1B4F72]">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* User Session Info */}
              {user ? (
                <div className="flex items-center gap-3">
                  <Link
                    href="/orders"
                    className="flex items-center gap-1 px-3 py-1.5 bg-sky-900 hover:bg-sky-850 text-white font-medium rounded-lg text-xs transition-colors"
                  >
                    <FileText className="w-4 h-4" /> My Orders
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-300 hover:text-white hover:bg-[#153e5a] rounded-lg transition-colors focus:outline-none"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className="flex items-center gap-1.5 px-4 py-2 bg-transparent border border-white hover:bg-white/10 text-white font-semibold rounded-xl text-sm transition-all"
                >
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex items-center md:hidden gap-3">
              {/* Cart Icon (always visible on mobile) */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 text-white hover:text-[#F39C12] transition-colors"
              >
                <ShoppingCart className="w-6 h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#F39C12] text-xs font-bold text-[#1A1A2E] ring-2 ring-[#1B4F72]">
                    {cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white hover:text-gray-300 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#153e5a] border-t border-blue-900/30 px-2 pt-2 pb-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-semibold hover:bg-blue-900/20 ${
                  pathname === link.href ? 'text-[#F39C12] bg-[#1B4F72]/45' : 'text-white'
                }`}
              >
                {link.name}
              </Link>
            ))}

             {user ? (
              <div className="pt-4 border-t border-blue-900/30 mt-4 space-y-2 px-3">
                <Link
                  href="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 w-full py-2 text-white font-semibold text-sm"
                >
                  <Briefcase className="w-5 h-5" /> My Orders
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }}
                  className="flex items-center gap-2 w-full py-2 text-gray-300 hover:text-white font-semibold text-sm"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-blue-900/30 mt-4 px-3">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#F39C12] text-slate-900 font-bold rounded-xl text-center text-sm shadow-md"
                >
                  <User className="w-4 h-4" /> Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#1B4F72] border-t border-white/10 shadow-lg px-2 pb-safe bg-opacity-95 backdrop-blur-md">
        <div className="flex justify-around items-center h-16">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              pathname === '/' ? 'text-[#F39C12] scale-105' : 'text-gray-300 hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Home</span>
          </Link>

          <Link
            href="/products"
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              pathname?.startsWith('/products') ? 'text-[#F39C12] scale-105' : 'text-gray-300 hover:text-white'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Shop</span>
          </Link>

          <Link
            href="/services"
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              pathname?.startsWith('/services') ? 'text-[#F39C12] scale-105' : 'text-gray-300 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Services</span>
          </Link>

          <Link
            href="/orders"
            className={`flex flex-col items-center justify-center flex-1 h-full transition-all ${
              pathname?.startsWith('/orders') ? 'text-[#F39C12] scale-105' : 'text-gray-300 hover:text-white'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-1">Orders</span>
          </Link>

          <button
            onClick={() => setCartOpen(true)}
            className={`flex flex-col items-center justify-center flex-1 h-full relative transition-all ${
              cartOpen ? 'text-[#F39C12] scale-105' : 'text-gray-300 hover:text-white'
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#F39C12] text-[9px] font-bold text-[#1A1A2E] ring-1 ring-[#1B4F72]">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold mt-1">Cart</span>
          </button>
        </div>
      </nav>

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
