'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface ProductSortSelectProps {
  initialSort: string
}

export default function ProductSortSelect({ initialSort }: ProductSortSelectProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('sort', value)
    } else {
      params.delete('sort')
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <select
      value={initialSort}
      title="Sort by option"
      onChange={(e) => handleSortChange(e.target.value)}
      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#1B4F72]"
    >
      <option value="">Newest Added</option>
      <option value="price_asc">Price: Low to High</option>
      <option value="price_desc">Price: High to Low</option>
    </select>
  )
}
