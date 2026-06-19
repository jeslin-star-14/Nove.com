import React, { useState } from 'react'
import { clsx } from 'clsx'
import { MdExpandMore, MdExpandLess, MdClose, MdFilterList } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { useQuery } from '@tanstack/react-query'
import { categoryService } from '@/services/categoryService'
import { formatCurrency } from '@/lib/formatters'
import type { ProductFilterParams } from '@/types/product.types'

interface ProductFiltersProps {
  filters: ProductFilterParams
  onChange: (filters: ProductFilterParams) => void
  onClear: () => void
  resultCount?: number
}

const PRICE_RANGES = [
  { label: 'Under ₹500',       min: 0,    max: 500   },
  { label: '₹500 - ₹1,000',    min: 500,  max: 1000  },
  { label: '₹1,000 - ₹2,500',  min: 1000, max: 2500  },
  { label: '₹2,500 - ₹5,000',  min: 2500, max: 5000  },
  { label: 'Above ₹5,000',     min: 5000, max: undefined },
]

const SIZES  = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']
const COLORS = [
  { name: 'Black',  hex: '#000000' }, { name: 'White',  hex: '#FFFFFF' },
  { name: 'Red',    hex: '#EF4444' }, { name: 'Blue',   hex: '#3B82F6' },
  { name: 'Green',  hex: '#22C55E' }, { name: 'Yellow', hex: '#EAB308' },
  { name: 'Pink',   hex: '#EC4899' }, { name: 'Purple', hex: '#A855F7' },
  { name: 'Gray',   hex: '#6B7280' }, { name: 'Navy',   hex: '#1E3A5F' },
]

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-secondary-100 py-4">
      <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center justify-between text-sm font-semibold text-secondary-900">
        {title}
        {open ? <MdExpandLess size={18} /> : <MdExpandMore size={18} />}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  )
}

export function ProductFilters({ filters, onChange, onClear, resultCount }: ProductFiltersProps) {
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => { const { data } = await categoryService.getAllCategories(); return data.data },
  })

  const activeCount = Object.values(filters).filter((v) => v !== undefined && v !== '').length

  const toggleArrayValue = (key: 'size' | 'color', value: string) => {
    onChange({ ...filters, [key]: filters[key] === value ? undefined : value })
  }

  return (
    <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-secondary-100 bg-secondary-50">
        <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2">
          <MdFilterList size={18} /> Filters
          {activeCount > 0 && <span className="text-2xs bg-primary-600 text-white px-1.5 py-0.5 rounded-full">{activeCount}</span>}
        </h3>
        {activeCount > 0 && (
          <button onClick={onClear} className="text-xs text-primary-600 hover:text-primary-700 font-medium">
            Clear all
          </button>
        )}
      </div>

      <div className="px-5">
        {/* Category */}
        <FilterSection title="Category">
          <div className="space-y-2">
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  checked={filters.categoryId === cat.id}
                  onChange={() => onChange({ ...filters, categoryId: cat.id, subCategoryId: undefined })}
                  className="text-primary-600 focus:ring-primary-400"
                />
                <span className="text-sm text-secondary-700">{cat.name}</span>
              </label>
            ))}
          </div>
        </FilterSection>

        {/* Subcategory (if category selected) */}
        {filters.categoryId && (
          <FilterSection title="Subcategory">
            <div className="space-y-2">
              {(categories.find((c) => c.id === filters.categoryId)?.subCategories ?? []).map((sub) => (
                <label key={sub.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="subcategory"
                    checked={filters.subCategoryId === sub.id}
                    onChange={() => onChange({ ...filters, subCategoryId: sub.id })}
                    className="text-primary-600 focus:ring-primary-400"
                  />
                  <span className="text-sm text-secondary-700">{sub.name}</span>
                </label>
              ))}
            </div>
          </FilterSection>
        )}

        {/* Price */}
        <FilterSection title="Price Range">
          <div className="space-y-2">
            {PRICE_RANGES.map((range) => {
              const isActive = filters.minPrice === range.min && filters.maxPrice === range.max
              return (
                <label key={range.label} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price"
                    checked={isActive}
                    onChange={() => onChange({ ...filters, minPrice: range.min, maxPrice: range.max })}
                    className="text-primary-600 focus:ring-primary-400"
                  />
                  <span className="text-sm text-secondary-700">{range.label}</span>
                </label>
              )
            })}
          </div>
        </FilterSection>

        {/* Size */}
        <FilterSection title="Size">
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <button
                key={size}
                onClick={() => toggleArrayValue('size', size)}
                className={clsx(
                  'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                  filters.size === size
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-secondary-300 text-secondary-700 hover:border-primary-400',
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </FilterSection>

        {/* Color */}
        <FilterSection title="Color">
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map(({ name, hex }) => (
              <button
                key={name}
                onClick={() => toggleArrayValue('color', name)}
                title={name}
                className={clsx(
                  'w-8 h-8 rounded-full border-2 transition-transform hover:scale-110',
                  filters.color === name ? 'border-primary-500 scale-110' : 'border-secondary-200',
                )}
                style={{ background: hex }}
              />
            ))}
          </div>
        </FilterSection>

        {/* Brand (text input) */}
        <FilterSection title="Brand" defaultOpen={false}>
          <input
            placeholder="Search brand…"
            value={filters.brand ?? ''}
            onChange={(e) => onChange({ ...filters, brand: e.target.value || undefined })}
            className="w-full h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
        </FilterSection>
      </div>

      {resultCount !== undefined && (
        <div className="px-5 py-3 border-t border-secondary-100 bg-secondary-50 text-xs text-secondary-500">
          {resultCount} product{resultCount !== 1 ? 's' : ''} found
        </div>
      )}
    </div>
  )
}

// ─── Mobile filter drawer wrapper ─────────────────────────────────────────────
interface MobileFilterDrawerProps extends ProductFiltersProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileFilterDrawer({ isOpen, onClose, ...props }: MobileFilterDrawerProps) {
  return (
    <>
      <div
        className={clsx('fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity', isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none')}
        onClick={onClose}
      />
      <div className={clsx(
        'fixed left-0 top-0 h-full w-80 max-w-[85vw] bg-white z-50 lg:hidden overflow-y-auto transition-transform duration-300',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      )}>
        <div className="flex items-center justify-between p-4 border-b border-secondary-100 sticky top-0 bg-white z-10">
          <h2 className="text-base font-semibold text-secondary-900">Filters</h2>
          <button onClick={onClose}><MdClose size={20} className="text-secondary-500" /></button>
        </div>
        <ProductFilters {...props} />
        <div className="p-4">
          <Button fullWidth onClick={onClose}>Apply Filters</Button>
        </div>
      </div>
    </>
  )
}