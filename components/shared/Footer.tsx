import Link from 'next/link'
import { Mail, Phone, MapPin, Printer } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#1A1A2E] text-gray-400 py-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand details */}
        <div className="space-y-4">
          <Link href="/" className="inline-block">
            <span className="text-lg font-black tracking-tight text-white">
              MILAX<span className="text-[#F39C12]">ENTERPRISES</span>
            </span>
          </Link>
          <p className="text-sm text-gray-400 max-w-sm">
            Your premium supplier for office stationery, custom screen printing, binding, and professional office deployment services.
          </p>
          <p className="text-xs text-gray-500">
            &copy; {currentYear} Milax Enterprises Ltd. All rights reserved.
          </p>
        </div>

        {/* Quick links */}
        <div className="space-y-4">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase">Shop Sections</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/products" className="hover:text-white transition-colors">
                Browse Products
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white transition-colors">
                Custom Services
              </Link>
            </li>
            <li>
              <Link href="/auth/login" className="hover:text-white transition-colors">
                My Account
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="space-y-4">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase">Get in touch</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#F39C12]" />
              <span>0727407275</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#F39C12]" />
              <span>milaxenterprises@gmail.com</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F39C12] mt-0.5" />
              <div>
                <span className="block">Ambwere PLaza Wing B, Wanyoike&apos;s place</span>
                <span className="block text-xs text-gray-500 mt-0.5">P.O. Box 2848 - 50100</span>
              </div>
            </li>
            <li className="flex items-center gap-2 text-xs text-gray-500 pt-1">
              <span>Mon - Sat: 8:00 AM - 6:00 PM</span>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
