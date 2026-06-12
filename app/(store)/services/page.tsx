import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Settings, FileText, CheckCircle, Clock, Info } from 'lucide-react'

const fallbackServices = [
  { id: '1', name: 'Screen Printing', slug: 'screen-printing', description: 'Custom high-quality screen printing on office apparel, promotional t-shirts, branded tote bags, and corporate gifts. Perfect for events and staff uniforms.', base_price: 500, price_unit: 'per unit', turnaround_days: 3, requires_file_upload: true },
  { id: '2', name: 'Book Binding', slug: 'book-binding', description: 'Professional binding options including spiral, wire-o, tape, and hardcover binding for reports, dissertations, manuals, and business portfolios.', base_price: 150, price_unit: 'per copy', turnaround_days: 1, requires_file_upload: false },
  { id: '3', name: 'Normal Printing', slug: 'normal-printing', description: 'High-speed document printing, copying, and scanning in crisp black-and-white or high-fidelity full color. Standard paper stock options included.', base_price: 5, price_unit: 'per page', turnaround_days: 1, requires_file_upload: true }
]

export default async function ServicesPage() {
  const supabase = createClient()
  
  let services: any[] = []
  try {
    const { data } = await supabase.from('services').select('*').eq('is_active', true)
    if (data && data.length > 0) services = data
  } catch {}

  const activeServices = services.length > 0 ? services : fallbackServices

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-tight">
          Professional Office & <span className="text-[#F39C12]">Print Services</span>
        </h1>
        <p className="text-base text-gray-500 font-medium">
          We offer specialized print jobs, document styling, binding, and bespoke branding solutions tailored to fit your business requirements.
        </p>
      </div>

      {/* Grid of services */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
        {activeServices.map((service) => (
          <div
            key={service.slug}
            className="bg-white border border-gray-100 rounded-3xl p-8 hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 flex flex-col justify-between"
          >
            <div className="space-y-6">
              {/* Service Icon Container */}
              <div className="w-14 h-14 bg-[#EAF4FB] text-[#1B4F72] rounded-2xl flex items-center justify-center">
                <Settings className="w-7 h-7" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold text-gray-800">{service.name}</h2>
                <p className="text-sm text-gray-500 leading-relaxed line-clamp-4">
                  {service.description}
                </p>
              </div>

              {/* Delivery stats info */}
              <div className="space-y-2.5 pt-4">
                <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
                  <Clock className="w-4 h-4 text-[#F39C12]" />
                  <span>Est. Turnaround: {service.turnaround_days} day(s)</span>
                </div>
                {service.requires_file_upload && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
                    <FileText className="w-4 h-4 text-[#1B4F72]" />
                    <span>Requires design/file upload</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing details and Action */}
            <div className="pt-8 mt-8 border-t border-gray-50 flex items-end justify-between">
              <div>
                <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider">
                  Base Price
                </span>
                <span className="text-xl font-black text-[#1B4F72]">
                  KES {service.base_price.toLocaleString()}
                  <span className="text-xs text-gray-500 font-medium font-sans">
                    {' '}/{service.price_unit}
                  </span>
                </span>
              </div>
              <Link
                href={`/services/${service.slug}`}
                className="px-5 py-2.5 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-blue-900/5"
              >
                Configure & Book
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Info Notice card */}
      <div className="bg-[#EAF4FB] rounded-2xl p-6 border border-[#EAF4FB] flex items-start gap-4 max-w-4xl mx-auto mt-12">
        <Info className="w-6 h-6 text-[#1B4F72] flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-[#1B4F72]">Custom Specifications & Bulk Orders</h4>
          <p className="text-xs text-blue-950/75 leading-relaxed">
            Need specifications not listed here? Or looking to print in massive quantities for your corporate brand? 
            Contact us directly on 0727407275 or milaxenterprises@gmail.com for custom pricing contracts.
          </p>
        </div>
      </div>
    </div>
  )
}
