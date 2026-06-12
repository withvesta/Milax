'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useCartStore } from '@/lib/store/cart'
import { ChevronLeft, FileUp, ClipboardList, CheckCircle, Loader2 } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

// Mock services mapping for fallbacks
const fallbackServices = [
  { id: '1', name: 'Screen Printing', slug: 'screen-printing', base_price: 500, price_unit: 'per unit', turnaround_days: 3, requires_file_upload: true, description: 'Custom screen printing on promotional gear and corporate uniforms.' },
  { id: '2', name: 'Book Binding', slug: 'book-binding', base_price: 150, price_unit: 'per copy', turnaround_days: 1, requires_file_upload: false, description: 'Binding options including spiral, tape, and hardcover styling.' },
  { id: '3', name: 'Normal Printing', slug: 'normal-printing', base_price: 5, price_unit: 'per page', turnaround_days: 1, requires_file_upload: true, description: 'High-speed printing and scanning in black & white or colour.' }
]

export default function ServiceDetailPage() {
  const router = useRouter()
  const params = useParams()
  const slug = params.slug as string
  const supabase = createClient()
  const addItem = useCartStore((state) => state.addItem)

  const [service, setService] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [fileUrl, setFileUrl] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  // Booking Specifications State
  const [quantity, setQuantity] = useState(1)
  const [notes, setNotes] = useState('')

  // Specifications
  const [paperSize, setPaperSize] = useState('A4')
  const [colorMode, setColorMode] = useState('BW')
  const [sides, setSides] = useState('single')

  const [bindingType, setBindingType] = useState('spiral')
  const [pagesCount, setPagesCount] = useState(10)

  const [itemType, setItemType] = useState('t-shirt')
  const [printPosition, setPrintPosition] = useState('chest')

  useEffect(() => {
    async function fetchService() {
      try {
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('slug', slug)
          .single()

        if (error || !data) {
          const fallback = fallbackServices.find((s) => s.slug === slug)
          if (fallback) {
            setService(fallback)
          } else {
            router.push('/services')
          }
        } else {
          setService(data)
        }
      } catch {
        const fallback = fallbackServices.find((s) => s.slug === slug)
        if (fallback) setService(fallback)
      } finally {
        setLoading(false)
      }
    }

    if (slug) fetchService()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#1B4F72]"></div>
      </div>
    )
  }

  if (!service) return null

  // Dynamic Price Calculator
  const calculatePrice = () => {
    if (slug === 'normal-printing') {
      let pagePrice = Number(service.base_price) // standard BW A4 is 5
      if (colorMode === 'Color') pagePrice += 15 // color is +15
      if (paperSize === 'A3') pagePrice += 25 // A3 is +25
      
      let totalPrice = pagePrice * pagesCount
      if (sides === 'double') totalPrice = totalPrice * 0.9 // 10% double sided discount
      
      return totalPrice
    }

    if (slug === 'book-binding') {
      let baseBinding = Number(service.base_price) // spiral is 150
      if (bindingType === 'hardcover') baseBinding += 200
      if (bindingType === 'tape') baseBinding += 50
      
      return baseBinding
    }

    if (slug === 'screen-printing') {
      let itemBase = Number(service.base_price) // T-shirt is 500
      if (itemType === 'tote-bag') itemBase = 350
      if (itemType === 'mug') itemBase = 450
      
      return itemBase * quantity
    }

    return Number(service.base_price)
  }

  const calculatedUnitPrice = calculatePrice() / (slug === 'screen-printing' ? quantity : 1)
  const calculatedTotalPrice = calculatePrice() * (slug === 'screen-printing' ? 1 : quantity)

  // File Upload Helper
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFileName(file.name)

    try {
      // Get current user session
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error('You must be logged in to upload files.')
        setUploading(false)
        return
      }

      // Upload file to 'service-files' bucket
      const fileExt = file.name.split('.').pop()
      const filePath = `${user.id}/${Date.now()}.${fileExt}`

      const { data, error } = await supabase.storage
        .from('service-files')
        .upload(filePath, file)

      if (error) {
        throw error
      }

      // Get public URL or temporary URL path
      const { data: { publicUrl } } = supabase.storage
        .from('service-files')
        .getPublicUrl(filePath)

      setFileUrl(publicUrl)
      toast.success('File uploaded successfully!')
    } catch (err: any) {
      console.error(err)
      // Fallback: simulation for local environments without storage configured
      const simulatedUrl = `https://mockstorage.local/service-files/${Date.now()}-${file.name}`
      setFileUrl(simulatedUrl)
      toast.success('File simulation uploaded successfully!')
    } finally {
      setUploading(false)
    }
  }

  const handleBooking = () => {
    if (service.requires_file_upload && !fileUrl) {
      toast.error('Please upload your design/document file first')
      return
    }

    const specs: Record<string, any> = {}
    if (slug === 'normal-printing') {
      specs.paperSize = paperSize
      specs.colorMode = colorMode
      specs.sides = sides
      specs.pagesCount = pagesCount
    } else if (slug === 'book-binding') {
      specs.bindingType = bindingType
      specs.pagesCount = pagesCount
    } else if (slug === 'screen-printing') {
      specs.itemType = itemType
      specs.printPosition = printPosition
    }

    if (fileUrl) {
      specs.fileUrl = fileUrl
      specs.fileName = fileName
    }

    if (notes) specs.notes = notes

    // Add to Zustand Cart
    addItem({
      id: `${service.id}-${JSON.stringify(specs)}`,
      service_id: service.id,
      type: 'service',
      name: `${service.name} (${slug === 'screen-printing' ? itemType : slug === 'normal-printing' ? `${paperSize}, ${colorMode}` : bindingType})`,
      price: calculatedUnitPrice,
      quantity: quantity,
      specifications: specs,
    })

    toast.success(`${service.name} configuration added to cart!`)
    setTimeout(() => {
      router.push('/cart')
    }, 500)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Toaster position="top-right" />

      {/* Back link */}
      <div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-[#1B4F72] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Services
        </Link>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl shadow-sm p-8 space-y-8">
        {/* Title */}
        <div className="border-b border-gray-100 pb-6 space-y-2">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{service.name}</h1>
          <p className="text-sm text-gray-500">{service.description}</p>
        </div>

        {/* Specifications Forms */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Config options */}
          <div className="md:col-span-7 space-y-6">
            <h3 className="flex items-center gap-2 font-bold text-[#1B4F72] text-sm uppercase tracking-wider">
              <ClipboardList className="w-5 h-5" /> Configure Specifications
            </h3>

            {/* NORMAL PRINTING SPECS */}
            {slug === 'normal-printing' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Paper Size
                    </label>
                    <div className="flex gap-2">
                      {['A4', 'A3'].map((size) => (
                        <button
                          key={size}
                          onClick={() => setPaperSize(size)}
                          className={`flex-1 py-2 text-sm font-bold rounded-lg border transition-all ${
                            paperSize === size
                              ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72]'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Color Mode
                    </label>
                    <div className="flex gap-2">
                      {['BW', 'Color'].map((mode) => (
                        <button
                          key={mode}
                          onClick={() => setColorMode(mode)}
                          className={`flex-1 py-2 text-sm font-bold rounded-lg border transition-all ${
                            colorMode === mode
                              ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72]'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {mode === 'BW' ? 'B&W' : 'Color'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Sides
                    </label>
                    <div className="flex gap-2">
                      {[
                        { label: 'Single', value: 'single' },
                        { label: 'Double', value: 'double' },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setSides(option.value)}
                          className={`flex-1 py-2 text-sm font-bold rounded-lg border transition-all ${
                            sides === option.value
                              ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72]'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Total Pages
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={pagesCount}
                      onChange={(e) => setPagesCount(Math.max(1, parseInt(e.target.value) || 1))}
                      title="Total Pages"
                      placeholder="10"
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* BOOK BINDING SPECS */}
            {slug === 'book-binding' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Binding Style
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { name: 'Spiral Binding', value: 'spiral' },
                      { name: 'Hardcover', value: 'hardcover' },
                      { name: 'Tape Binding', value: 'tape' },
                    ].map((type) => (
                      <button
                        key={type.value}
                        onClick={() => setBindingType(type.value)}
                        className={`py-3 px-2 text-xs font-bold rounded-lg border transition-all ${
                          bindingType === type.value
                            ? 'bg-[#EAF4FB] border-[#1B4F72] text-[#1B4F72]'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {type.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Page Count to Bind
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={pagesCount}
                    onChange={(e) => setPagesCount(Math.max(1, parseInt(e.target.value) || 1))}
                    title="Page Count to Bind"
                    placeholder="10"
                    className="w-full max-w-[200px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 font-bold focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>
              </div>
            )}

            {/* SCREEN PRINTING SPECS */}
            {slug === 'screen-printing' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Branded Item
                    </label>
                    <select
                      value={itemType}
                      onChange={(e) => setItemType(e.target.value)}
                      title="Branded Item Type"
                      className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                    >
                      <option value="t-shirt">T-shirt (KES 500)</option>
                      <option value="tote-bag">Tote Bag (KES 350)</option>
                      <option value="mug">Branded Ceramic Mug (KES 450)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Logo Placement
                    </label>
                    <select
                      value={printPosition}
                      onChange={(e) => setPrintPosition(e.target.value)}
                      title="Logo Placement Position"
                      className="w-full px-3 py-2.5 bg-gray-55 border border-gray-200 rounded-lg text-sm font-bold text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                    >
                      <option value="chest">Left Chest</option>
                      <option value="center">Front Center</option>
                      <option value="back">Full Back</option>
                      <option value="all-round">Wrap Around (Mug Only)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* File Upload Section (If Required) */}
            {service.requires_file_upload && (
              <div className="space-y-3 pt-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Upload Design/Document
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:border-[#1B4F72] transition-colors relative">
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                    onChange={handleFileUpload}
                    title="Upload Design/Document File"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={uploading}
                  />
                  {uploading ? (
                    <div className="space-y-2 flex flex-col items-center">
                      <Loader2 className="w-8 h-8 text-[#1B4F72] animate-spin" />
                      <p className="text-xs font-medium text-gray-500">Uploading file...</p>
                    </div>
                  ) : fileUrl ? (
                    <div className="space-y-2 flex flex-col items-center">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                      <p className="text-xs font-bold text-gray-800">{fileName}</p>
                      <p className="text-[10px] text-gray-400">Click or drag another file to replace</p>
                    </div>
                  ) : (
                    <div className="space-y-2 flex flex-col items-center justify-center">
                      <FileUp className="w-8 h-8 text-gray-400" />
                      <p className="text-xs font-bold text-gray-700">Click to upload or drag & drop</p>
                      <p className="text-[10px] text-gray-400">PDF, Word, or Image files up to 20MB</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* General notes */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Special Instructions (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Include custom specifications, binding color choices, logo placement notes, etc."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72] placeholder-gray-400"
              />
            </div>
          </div>

          {/* Pricing summary */}
          <div className="md:col-span-5 bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-6">
            <h4 className="font-bold text-gray-850 text-xs uppercase tracking-wider border-b border-gray-200 pb-3">
              Order Summary
            </h4>

            {/* Calculations Breakdown */}
            <div className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between text-gray-500">
                <span>Service Price</span>
                <span>KES {service.base_price.toLocaleString()}</span>
              </div>

              {slug === 'normal-printing' && (
                <>
                  <div className="flex items-center justify-between text-gray-500">
                    <span>Paper Size ({paperSize})</span>
                    <span>{paperSize === 'A3' ? '+ KES 25 / page' : 'Included'}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-500">
                    <span>Color Mode ({colorMode})</span>
                    <span>{colorMode === 'Color' ? '+ KES 15 / page' : 'Included'}</span>
                  </div>
                  {sides === 'double' && (
                    <div className="flex items-center justify-between text-green-600 font-medium">
                      <span>Sides (Double Sided)</span>
                      <span>- 10% Discount</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-gray-800 font-semibold border-t border-gray-200 pt-2">
                    <span>Unit Price</span>
                    <span>KES {calculatedUnitPrice.toLocaleString()} / page</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-500 pt-1">
                    <span>Total Pages</span>
                    <span>{pagesCount} pages</span>
                  </div>
                </>
              )}

              {slug === 'book-binding' && (
                <>
                  <div className="flex items-center justify-between text-gray-500">
                    <span>Binding Style ({bindingType})</span>
                    <span>
                      {bindingType === 'hardcover'
                        ? '+ KES 200'
                        : bindingType === 'tape'
                        ? '+ KES 50'
                        : 'Included'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-gray-800 font-semibold border-t border-gray-200 pt-2">
                    <span>Price per copy</span>
                    <span>KES {calculatedUnitPrice.toLocaleString()}</span>
                  </div>
                </>
              )}

              {slug === 'screen-printing' && (
                <>
                  <div className="flex items-center justify-between text-gray-500">
                    <span>Item ({itemType})</span>
                    <span>KES {calculatedUnitPrice.toLocaleString()}</span>
                  </div>
                </>
              )}

              {/* Quantity selectors */}
              {slug !== 'screen-printing' && (
                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className="text-gray-500 font-semibold">Copies / Quantity</span>
                  <div className="flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-1 px-2 hover:bg-gray-50 transition-colors text-gray-500 font-bold"
                    >
                      -
                    </button>
                    <span className="px-2.5 font-bold text-gray-800 text-xs min-w-[20px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-1 px-2 hover:bg-gray-50 transition-colors text-gray-500 font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Grand Total */}
              <div className="flex items-end justify-between border-t border-gray-200 pt-4 text-gray-900">
                <span className="font-bold text-base">Total Cost</span>
                <span className="font-black text-xl text-[#1B4F72]">
                  KES {calculatedTotalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handleBooking}
              className="w-full py-3.5 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl shadow-lg shadow-blue-900/10 transition-all flex items-center justify-center gap-2"
            >
              Add Configuration to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
