import React, { useState } from 'react'
import { MdAdd, MdDelete, MdColorLens, MdStraighten } from 'react-icons/md'
import { clsx } from 'clsx'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface Variant {
  id?: string
  size: string
  color: string
  colorHex: string
  stock: number
  additionalPrice: number
  sku: string
}

interface VariantManagerProps {
  variants: Variant[]
  onChange: (variants: Variant[]) => void
}

const PRESET_SIZES  = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '28', '30', '32', '34', '36', '38', '40', 'Free Size']
const PRESET_COLORS = [
  { name: 'Black',   hex: '#000000' },
  { name: 'White',   hex: '#FFFFFF' },
  { name: 'Red',     hex: '#EF4444' },
  { name: 'Blue',    hex: '#3B82F6' },
  { name: 'Green',   hex: '#22C55E' },
  { name: 'Yellow',  hex: '#EAB308' },
  { name: 'Pink',    hex: '#EC4899' },
  { name: 'Purple',  hex: '#A855F7' },
  { name: 'Orange',  hex: '#F97316' },
  { name: 'Gray',    hex: '#6B7280' },
  { name: 'Navy',    hex: '#1E3A5F' },
  { name: 'Brown',   hex: '#92400E' },
]

function newVariant(): Variant {
  return { size: '', color: '', colorHex: '#000000', stock: 0, additionalPrice: 0, sku: '' }
}

export function VariantManager({ variants, onChange }: VariantManagerProps) {
  const [sizePickerIdx,  setSizePickerIdx]  = useState<number | null>(null)
  const [colorPickerIdx, setColorPickerIdx] = useState<number | null>(null)

  const add    = () => onChange([...variants, newVariant()])
  const remove = (i: number) => onChange(variants.filter((_, idx) => idx !== i))

  const update = (i: number, field: keyof Variant, value: string | number) =>
    onChange(variants.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)))

  const pickSize  = (i: number, size: string)  => { update(i, 'size', size);  setSizePickerIdx(null) }
  const pickColor = (i: number, name: string, hex: string) => { update(i, 'color', name); update(i, 'colorHex', hex); setColorPickerIdx(null) }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-secondary-900">Product Variants</p>
          <p className="text-xs text-secondary-500 mt-0.5">Add size/colour combinations with individual stock and pricing</p>
        </div>
        <Button type="button" size="sm" variant="outline" icon={<MdAdd size={16} />} onClick={add}>
          Add Variant
        </Button>
      </div>

      {variants.length === 0 ? (
        <div className="border-2 border-dashed border-secondary-200 rounded-xl p-8 text-center">
          <p className="text-sm text-secondary-500">No variants added. Click <strong>Add Variant</strong> to specify sizes and colours.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Column headers */}
          <div className="hidden sm:grid grid-cols-[1fr_1fr_80px_100px_140px_36px] gap-2 px-1">
            {['Size', 'Colour', 'Stock', '+ Price (₹)', 'SKU', ''].map((h) => (
              <p key={h} className="text-xs font-medium text-secondary-500 uppercase tracking-wide">{h}</p>
            ))}
          </div>

          {variants.map((variant, i) => (
            <div key={i} className="relative bg-secondary-50 rounded-xl border border-secondary-200 p-3">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_80px_100px_140px_36px] gap-2 items-center">

                {/* Size */}
                <div className="relative">
                  <label className="sm:hidden text-xs text-secondary-500 mb-1 block">Size</label>
                  <div className="flex gap-1.5">
                    <input
                      value={variant.size}
                      onChange={(e) => update(i, 'size', e.target.value)}
                      placeholder="e.g. M"
                      className="flex-1 h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setSizePickerIdx(i === sizePickerIdx ? null : i)}
                      className="w-9 h-9 rounded-lg border border-secondary-300 bg-white flex items-center justify-center text-secondary-500 hover:border-primary-400 hover:text-primary-600 transition-colors"
                      title="Quick pick size"
                    >
                      <MdStraighten size={16} />
                    </button>
                  </div>

                  {/* Size picker dropdown */}
                  {sizePickerIdx === i && (
                    <div className="absolute top-full mt-1 left-0 z-20 bg-white border border-secondary-200 rounded-xl shadow-dropdown p-2 flex flex-wrap gap-1 w-52">
                      {PRESET_SIZES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => pickSize(i, s)}
                          className={clsx(
                            'px-2 py-1 text-xs rounded-lg border transition-colors',
                            variant.size === s
                              ? 'bg-primary-600 text-white border-primary-600'
                              : 'border-secondary-200 text-secondary-700 hover:border-primary-400 hover:text-primary-600',
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Colour */}
                <div className="relative">
                  <label className="sm:hidden text-xs text-secondary-500 mb-1 block">Colour</label>
                  <div className="flex gap-1.5">
                    <div className="relative flex-1">
                      <span
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border border-secondary-300"
                        style={{ background: variant.colorHex }}
                      />
                      <input
                        value={variant.color}
                        onChange={(e) => update(i, 'color', e.target.value)}
                        placeholder="e.g. Navy"
                        className="w-full h-9 pl-8 pr-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setColorPickerIdx(i === colorPickerIdx ? null : i)}
                      className="w-9 h-9 rounded-lg border border-secondary-300 bg-white flex items-center justify-center text-secondary-500 hover:border-primary-400 hover:text-primary-600 transition-colors"
                      title="Quick pick colour"
                    >
                      <MdColorLens size={16} />
                    </button>
                  </div>

                  {/* Colour picker */}
                  {colorPickerIdx === i && (
                    <div className="absolute top-full mt-1 left-0 z-20 bg-white border border-secondary-200 rounded-xl shadow-dropdown p-3 w-52">
                      <div className="grid grid-cols-6 gap-1.5">
                        {PRESET_COLORS.map(({ name, hex }) => (
                          <button
                            key={name}
                            type="button"
                            onClick={() => pickColor(i, name, hex)}
                            title={name}
                            className={clsx(
                              'w-7 h-7 rounded-lg border-2 transition-transform hover:scale-110',
                              variant.colorHex === hex ? 'border-primary-500 scale-110' : 'border-transparent',
                            )}
                            style={{ background: hex }}
                          />
                        ))}
                      </div>
                      <input
                        type="color"
                        value={variant.colorHex}
                        onChange={(e) => { update(i, 'colorHex', e.target.value) }}
                        className="w-full h-8 mt-2 rounded cursor-pointer border border-secondary-200"
                        title="Custom colour"
                      />
                    </div>
                  )}
                </div>

                {/* Stock */}
                <div>
                  <label className="sm:hidden text-xs text-secondary-500 mb-1 block">Stock</label>
                  <input
                    type="number"
                    min={0}
                    value={variant.stock}
                    onChange={(e) => update(i, 'stock', parseInt(e.target.value) || 0)}
                    className="w-full h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
                  />
                </div>

                {/* Additional price */}
                <div>
                  <label className="sm:hidden text-xs text-secondary-500 mb-1 block">+ Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={variant.additionalPrice}
                    onChange={(e) => update(i, 'additionalPrice', parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="w-full h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
                  />
                </div>

                {/* SKU */}
                <div>
                  <label className="sm:hidden text-xs text-secondary-500 mb-1 block">SKU</label>
                  <input
                    value={variant.sku}
                    onChange={(e) => update(i, 'sku', e.target.value)}
                    placeholder="Variant SKU"
                    className="w-full h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 bg-white"
                  />
                </div>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-secondary-400 hover:text-danger-500 hover:bg-danger-50 transition-colors"
                  title="Remove variant"
                >
                  <MdDelete size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {variants.length > 0 && (
        <div className="flex items-center justify-between text-xs text-secondary-500 px-1">
          <span>{variants.length} variant{variants.length !== 1 ? 's' : ''} configured</span>
          <span>Total stock: {variants.reduce((acc, v) => acc + (v.stock || 0), 0)} units</span>
        </div>
      )}
    </div>
  )
}