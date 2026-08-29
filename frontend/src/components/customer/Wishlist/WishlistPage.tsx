import React from 'react'
import { MdFavoriteBorder, MdShoppingCart } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useQuery } from '@tanstack/react-query'
import { userService } from '@/services/userService'

export function WishlistPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await userService.getWishlist()
      return data.data ?? []
    },
  })

  const items = Array.isArray(data) ? data : []

  if (isLoading) {
    return <div className="p-6 text-sm text-secondary-500">Loading your wishlist…</div>
  }

  if (!items.length) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<MdFavoriteBorder size={34} className="text-secondary-400" />}
          title="Your wishlist is empty"
          description="Save products you love to come back later."
          action={{
            label: 'Start Shopping',
            onClick: () => window.location.assign('/products'),
          }}
        />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-secondary-900">Wishlist</h1>
        <span className="text-sm text-secondary-500">{items.length} item{items.length > 1 ? 's' : ''}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item: any, index: number) => (
          <div key={item?.id ?? index} className="rounded-2xl border border-secondary-200 bg-white p-4 shadow-card">
            <div className="h-40 rounded-xl bg-secondary-100 mb-3" />
            <p className="text-sm font-semibold text-secondary-900">{item?.name ?? 'Saved item'}</p>
            <p className="text-xs text-secondary-500 mt-1">{item?.brand ?? 'NOVE'}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
