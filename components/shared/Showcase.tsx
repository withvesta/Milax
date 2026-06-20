'use client'

import { useState, useEffect } from 'react'
import { X, ZoomIn } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface ShowcaseItem {
  src: string
  title: string
  desc: string
}

const FALLBACK_FLYERS: ShowcaseItem[] = [
  {
    src: 'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-1.jpg',
    title: 'Printing & Photocopy Offerings',
    desc: 'General stationery, NSSF, SHA, and KRA services guide.'
  },
  {
    src: 'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-2.jpg',
    title: 'Milax Corporate Catalog',
    desc: 'Helb application, payslips, and business registration.'
  },
  {
    src: 'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-3.jpg',
    title: 'Printers & Custom Apparel',
    desc: 'T-shirt printing, receipt books, and wedding cards.'
  },
  {
    src: 'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-4.jpg',
    title: '3D Signs & Trophies',
    desc: 'Garment printing, light boxes, plaques, and customized notebooks.'
  },
  {
    src: 'https://dafvnfmdcioaaxyabjli.supabase.co/storage/v1/object/public/product-images/flyers/flyer-5.jpg',
    title: '2026 Calendar & Contact Hub',
    desc: 'Complete 2026 calendar and key local contact lines.'
  }
]

export default function Showcase() {
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const [flyers, setFlyers] = useState<ShowcaseItem[]>(FALLBACK_FLYERS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchShowcaseItems() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('products')
          .select('name, description, images, sku')
          .like('sku', 'flyer-%')
          .order('sku', { ascending: true })

        if (error) {
          // Graceful fallback to default CDN URLs
          console.warn('Could not load showcase from database, falling back to CDN:', error.message)
          return
        }

        if (data && data.length > 0) {
          setFlyers(data.map(item => ({
            src: item.images && item.images[0] ? item.images[0] : '',
            title: item.name,
            desc: item.description || ''
          })))
        }
      } catch (err) {
        console.warn('Error fetching showcase items:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchShowcaseItems()
  }, [])

  return (
    <>
      <section className="bg-gray-100/50 py-16 border-t border-b border-gray-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#1B4F72] uppercase tracking-widest bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-100">
              Catalog & Showcase
            </span>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight mt-4">
              Our Services & Banners
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Click on any flyer or calendar below to view it in full screen and explore our custom branding and corporate stationery details.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {flyers.map((flyer, index) => (
              <div
                key={index}
                onClick={() => setActiveImage(flyer.src)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 cursor-pointer transition-all duration-350 hover:-translate-y-2 flex flex-col group"
              >
                <div className="relative aspect-[1/1.4] overflow-hidden bg-gray-50">
                  <img
                    src={flyer.src}
                    alt={flyer.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[#1B4F72]/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F39C12] text-slate-900 font-bold text-xs rounded-full shadow-lg">
                      <ZoomIn className="w-3.5 h-3.5" /> Zoom In
                    </span>
                  </div>
                </div>
                <div className="p-4 text-center flex-1 flex flex-col justify-center border-t border-gray-50">
                  <h3 className="font-bold text-gray-800 text-xs line-clamp-1 group-hover:text-[#1B4F72] transition-colors">
                    {flyer.title}
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1 line-clamp-2">
                    {flyer.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeImage && (
        <div
          onClick={() => setActiveImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            onClick={() => setActiveImage(null)}
            className="absolute top-4 right-4 p-2.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-all"
            title="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeImage}
            alt="Fullscreen preview"
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </>
  )
}
