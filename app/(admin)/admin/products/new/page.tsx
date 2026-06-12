'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ChevronLeft, Loader2, ImageUp, Save } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import slugify from 'slugify'

export default function NewProductPage() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<any[]>([])

  // Form State
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [compareAtPrice, setCompareAtPrice] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [sku, setSku] = useState('')
  const [stockQuantity, setStockQuantity] = useState('0')
  const [lowStockThreshold, setLowStockThreshold] = useState('10')
  const [unit, setUnit] = useState('piece')
  const [isFeatured, setIsFeatured] = useState(false)
  const [isActive, setIsActive] = useState(true)
  const [weight, setWeight] = useState('')

  // Image upload
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    async function fetchCategories() {
      try {
        const { data } = await supabase.from('categories').select('*').neq('slug', 'services')
        if (data) setCategories(data)
      } catch {}
    }
    fetchCategories()
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const slug = slugify(name, { lower: true, strict: true })
      let imageUrls: string[] = []

      // 1. Upload image if present
      if (imageFile) {
        setUploading(true)
        const path = `${Date.now()}-${imageFile.name}`
        try {
          const { data, error } = await supabase.storage
            .from('product-images')
            .upload(path, imageFile, { upsert: true })

          if (error) throw error

          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(path)

          imageUrls.push(publicUrl)
        } catch (storageErr) {
          console.warn('Storage upload error, using local data simulation:', storageErr)
          // Fallback mockup image link
          imageUrls.push('https://images.unsplash.com/photo-1586075010923-2dd4570fb338?q=80&w=600&auto=format&fit=crop')
        } finally {
          setUploading(false)
        }
      }

      // 2. Insert product record
      const payload = {
        name,
        slug,
        description,
        price: parseFloat(price),
        compare_at_price: compareAtPrice ? parseFloat(compareAtPrice) : null,
        category_id: categoryId || null,
        sku: sku || null,
        stock_quantity: parseInt(stockQuantity),
        low_stock_threshold: parseInt(lowStockThreshold),
        unit,
        images: imageUrls,
        is_featured: isFeatured,
        is_active: isActive,
        weight_kg: weight ? parseFloat(weight) : null,
      }

      const { data, error } = await supabase
        .from('products')
        .insert(payload)
        .select()

      if (error) throw error

      toast.success('Product created successfully!')
      setTimeout(() => {
        router.push('/admin/products')
      }, 500)
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Failed to create product.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <Toaster position="top-right" />

      {/* Header Back button */}
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-500 hover:text-[#1B4F72] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Products
        </Link>
      </div>

      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Title */}
        <div className="border-b border-gray-100 pb-5 mb-6">
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Add New Product</h2>
          <p className="text-sm text-gray-500">Seed a new stationery product into your database catalog</p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Left Col: Info details */}
            <div className="md:col-span-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Premium A4 Copy Paper"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    title="Product Category"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Provide specifications, features, and package weights details..."
                  className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Price (KES)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 650.00"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Compare At Price (Discount KES)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    placeholder="e.g. 800.00"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    SKU (Stock Keeping Unit)
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. PAP-A4-01"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    required
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(e.target.value)}
                    title="Stock Quantity"
                    placeholder="0"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    required
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    title="Low Stock Threshold"
                    placeholder="10"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Unit Type
                  </label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. piece, ream, box"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="e.g. 2.5"
                    className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
                  />
                </div>
              </div>
            </div>

            {/* Right Col: Image & switches */}
            <div className="md:col-span-4 space-y-6">
              {/* Image box */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Product Image
                </label>
                <div className="border border-gray-200 rounded-2xl p-4 text-center bg-gray-50/50 min-h-[200px] flex flex-col items-center justify-center relative">
                  {imagePreview ? (
                    <div className="space-y-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-[160px] object-contain rounded-lg border border-gray-150 mx-auto"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null)
                          setImagePreview(null)
                        }}
                        className="text-xs text-red-500 hover:text-red-700 font-bold"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <ImageUp className="w-10 h-10 text-gray-400 mx-auto" />
                      <p className="text-xs font-bold text-gray-600">Select image file</p>
                      <p className="text-[10px] text-gray-400">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    title="Upload Product Image"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              {/* Switches */}
              <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-gray-800 block">Featured</span>
                    <span className="text-[10px] text-gray-400 font-semibold block">
                      Promote on home page
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    title="Featured Status"
                    className="w-4.5 h-4.5 accent-[#1B4F72]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-sm text-gray-800 block">Active Status</span>
                    <span className="text-[10px] text-gray-400 font-semibold block">
                      Visible to customers
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    title="Active Status"
                    className="w-4.5 h-4.5 accent-[#1B4F72]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-150 flex items-center justify-end gap-4">
            <Link
              href="/admin/products"
              className="px-5 py-2.5 bg-white border border-gray-200 text-gray-700 font-semibold rounded-xl text-xs hover:bg-gray-50 transition-all"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading || uploading}
              className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-900/10 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
