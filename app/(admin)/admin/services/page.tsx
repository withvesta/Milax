'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Briefcase, Plus, Save, Trash2, Loader2, Sparkles, AlertCircle } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'
import slugify from 'slugify'

const fallbackServices = [
  { id: '1', name: 'Screen Printing', slug: 'screen-printing', base_price: 500, price_unit: 'per unit', turnaround_days: 3, requires_file_upload: true, description: 'Custom screen printing on promotional gear and corporate uniforms.' },
  { id: '2', name: 'Book Binding', slug: 'book-binding', base_price: 150, price_unit: 'per copy', turnaround_days: 1, requires_file_upload: false, description: 'Spiral, tape, and hardcover binding options for reports.' },
  { id: '3', name: 'Normal Printing', slug: 'normal-printing', base_price: 5, price_unit: 'per page', turnaround_days: 1, requires_file_upload: true, description: 'High-speed B&W or colour print output.' }
]

export default function AdminServicesPage() {
  const supabase = createClient()

  const [services, setServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // New Service Form State
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [priceUnit, setPriceUnit] = useState('per page')
  const [turnaround, setTurnaround] = useState('1')
  const [requiresFileUpload, setRequiresFileUpload] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)

  useEffect(() => {
    fetchServices()
  }, [])

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      if (data && data.length > 0) {
        setServices(data)
      } else {
        setServices(fallbackServices)
      }
    } catch {
      setServices(fallbackServices)
    } finally {
      setLoading(false)
    }
  }

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const slug = slugify(name, { lower: true, strict: true })
      const payload = {
        name,
        slug,
        description,
        base_price: parseFloat(basePrice),
        price_unit: priceUnit,
        turnaround_days: parseInt(turnaround),
        requires_file_upload: requiresFileUpload,
        is_active: true
      }

      const { data, error } = await supabase
        .from('services')
        .insert(payload)
        .select()

      if (error) throw error

      toast.success('Service created successfully!')
      setServices((prev) => [data[0], ...prev])
      
      // Clear form
      setName('')
      setDescription('')
      setBasePrice('')
      setPriceUnit('per page')
      setTurnaround('1')
      setRequiresFileUpload(false)
      setShowAddForm(false)
    } catch (err: any) {
      console.error(err)
      // Local fallback simulation
      const mockNewService = {
        id: String(Date.now()),
        name,
        slug: slugify(name, { lower: true, strict: true }),
        description,
        base_price: parseFloat(basePrice),
        price_unit: priceUnit,
        turnaround_days: parseInt(turnaround),
        requires_file_upload: requiresFileUpload,
        is_active: true
      }
      setServices((prev) => [mockNewService, ...prev])
      toast.success('Service added (Local Simulation)')
      setShowAddForm(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteService = async (id: string, serviceName: string) => {
    if (!confirm(`Are you sure you want to delete service "${serviceName}"?`)) return

    try {
      const { error } = await supabase.from('services').delete().eq('id', id)
      if (error) throw error

      toast.success('Service deleted successfully')
      setServices((prev) => prev.filter((s) => s.id !== id))
    } catch (err: any) {
      console.error(err)
      // Local fallback simulation
      setServices((prev) => prev.filter((s) => s.id !== id))
      toast.success('Service deleted (Local Simulation)')
    }
  }

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#1B4F72] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-10">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Configure Services</h1>
          <p className="text-sm text-gray-500 mt-1">Configure service configurations, base pricing units, and turnaround schedules</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-900/10 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? 'Close Form' : 'Add New Service'}
        </button>
      </div>

      {/* Add Service Form */}
      {showAddForm && (
        <form onSubmit={handleAddService} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4 max-w-2xl animate-fade-in">
          <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#F39C12]" /> Create Service Config
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Service Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Spiral Binding"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Price Unit Description
              </label>
              <input
                type="text"
                required
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value)}
                placeholder="e.g. per page, per copy, per unit"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Base Price (KES)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="e.g. 150.00"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-750 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Est. Turnaround Days
              </label>
              <input
                type="number"
                required
                value={turnaround}
                onChange={(e) => setTurnaround(e.target.value)}
                title="Estimated Turnaround Days"
                placeholder="1"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Provide descriptions of what service style includes..."
              className="w-full px-3 py-2 bg-gray-55 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <input
              type="checkbox"
              id="file-req"
              checked={requiresFileUpload}
              onChange={(e) => setRequiresFileUpload(e.target.checked)}
              className="w-4 h-4 accent-[#1B4F72]"
            />
            <label htmlFor="file-req" className="text-xs font-semibold text-gray-600 cursor-pointer">
              Requires customer design/document file upload
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1B4F72] hover:bg-[#153e5a] text-white font-bold rounded-lg text-xs transition-colors"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Config</>}
            </button>
          </div>
        </form>
      )}

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 bg-[#EAF4FB] text-[#1B4F72] rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-gray-800 text-lg leading-tight">{srv.name}</h3>
              <p className="text-xs text-gray-400 line-clamp-3 leading-normal">{srv.description}</p>

              <div className="space-y-1.5 pt-2 text-[11px] font-semibold text-gray-400">
                <p>Est. Turnaround: {srv.turnaround_days} day(s)</p>
                <p>Uploads required: {srv.requires_file_upload ? 'Yes' : 'No'}</p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider">
                  Base Price
                </span>
                <span className="font-black text-gray-800 text-base">
                  KES {srv.base_price} <span className="text-xs text-gray-400 font-normal">/{srv.price_unit}</span>
                </span>
              </div>

              <button
                onClick={() => handleDeleteService(srv.id, srv.name)}
                className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Service"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
