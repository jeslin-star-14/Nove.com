import React from 'react'
import { MdAdd, MdRemove, MdDeleteOutline } from 'react-icons/md'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/lib/formatters'
import type { CartItem } from '@/types/cart.types'

export function CartItemRow({ item }: { item: CartItem }) {
  const { updateItem, removeItem } = useCart()

  const effectivePrice = item.discountedPrice ?? item.price

  return (
    <div className="flex gap-3 p-4">
      {/* Image */}
      <div className="w-20 h-20 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
        {item.productImageUrl ? (
          <img src={item.productImageUrl} alt={item.productTitle} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-secondary-300 text-3xl">👗</div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-secondary-900 line-clamp-1">{item.productTitle}</p>
        <p className="text-xs text-secondary-500 mt-0.5">{item.brand}</p>
        {(item.size || item.color) && (
          <div className="flex gap-2 mt-1">
            {item.size  && <span className="text-xs bg-secondary-100 text-secondary-600 px-2 py-0.5 rounded">Size: {item.size}</span>}
            {item.color && <span className="text-xs bg-secondary-100 text-secondary-600 px-2 py-0.5 rounded">Color: {item.color}</span>}
          </div>
        )}
        <p className="text-xs text-secondary-400 mt-0.5">By {item.sellerShopName}</p>

        {/* Price & controls */}
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="text-sm font-semibold text-secondary-900">{formatCurrency(effectivePrice * item.quantity)}</span>
            {item.discountedPrice && (
              <span className="ml-1.5 text-xs text-secondary-400 line-through">{formatCurrency(item.price * item.quantity)}</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                if (item.quantity <= 1) removeItem(item.id)
                else updateItem({ itemId: item.id, data: { quantity: item.quantity - 1 } })
              }}
              className="w-7 h-7 rounded-lg border border-secondary-200 flex items-center justify-center text-secondary-600 hover:bg-secondary-100 transition-colors"
            >
              <MdRemove size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
            <button
              onClick={() => updateItem({ itemId: item.id, data: { quantity: item.quantity + 1 } })}
              disabled={item.quantity >= item.stock}
              className="w-7 h-7 rounded-lg border border-secondary-200 flex items-center justify-center text-secondary-600 hover:bg-secondary-100 transition-colors disabled:opacity-40"
            >
              <MdAdd size={14} />
            </button>
            <button
              onClick={() => removeItem(item.id)}
              className="ml-1 w-7 h-7 rounded-lg flex items-center justify-center text-secondary-400 hover:text-danger-500 hover:bg-danger-50 transition-colors"
            >
              <MdDeleteOutline size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}