import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MdFilterList, MdStore } from 'react-icons/md'
import { ProductFilters, MobileFilterDrawer } from '@/components/common/Filters/ProductFilters'
import { Select } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { StarRating } from '@/components/ui/StarRating'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { useProducts } from '@/hooks/useProducts'
import { usePagination } from '@/hooks/usePagination'
import { useCart } from '@/hooks/useCart'
import { formatCurrency, calculateDiscountPercent } from '@/lib/formatters'
import { SORT_OPTIONS } from '@/lib/constants'
import type { ProductFilterParams } from '@/types/product.types'

export default function ProductListPage() {
  const [searchParams] = useSearchParams()
  const [filters, setFilters] = useState<ProductFilterParams>({
    categoryId: searchParams.get('category') ?? undefined,
  })
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const { addItem } = useCart()
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(12)

  const { data, isLoading } = useProducts({ ...filters, page, size_per_page: size })

  React.useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">All Products</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{totalElements} products available</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={<MdFilterList size={16} />} className="lg:hidden" onClick={() => setMobileFiltersOpen(true)}>
            Filters
          </Button>
          <div className="w-44">
            <Select
              options={SORT_OPTIONS}
              value={filters.sort ?? 'newest'}
              onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value as any }))}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Desktop filters sidebar */}
        <aside className="hidden lg:block w-72 shrink-0">
          <ProductFilters filters={filters} onChange={setFilters} onClear={() => setFilters({})} resultCount={totalElements} />
        </aside>

        {/* Mobile drawer */}
        <MobileFilterDrawer
          isOpen={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters({})}
        />

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <SectionLoader message="Loading products…" />
          ) : !data?.content?.length ? (
            <EmptyState title="No products found" description="Try adjusting your filters." />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {data.content.map((product) => {
                  const effectivePrice = product.discountedPrice ?? product.price
                  const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0

                  return (
                    <div key={product.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow group">
                      <Link to={`/products/${product.id}`} className="block relative aspect-square bg-secondary-100 overflow-hidden">
                        {product.images?.[0] ? (
                          <img src={product.images[0].imageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>
                        )}
                        {discountPct > 0 && <span className="absolute top-2 left-2 bg-danger-500 text-white text-2xs font-bold px-2 py-1 rounded-full">{discountPct}% OFF</span>}
                      </Link>
                      <div className="p-4">
                        <Link to={`/products/${product.id}`}>
                          <p className="text-sm font-medium text-secondary-900 line-clamp-1 hover:text-primary-600">{product.title}</p>
                        </Link>
                        <p className="text-xs text-secondary-500 mt-0.5">{product.brand}</p>
                        <Link to={`/shops/${product.sellerId}`} className="inline-flex items-center gap-1 text-2xs text-secondary-400 hover:text-primary-600 mt-1">
                          <MdStore size={11} /> {product.sellerShopName}
                        </Link>
                        {product.totalReviews > 0 && (
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <StarRating value={product.averageRating} size={12} />
                            <span className="text-2xs text-secondary-400">({product.totalReviews})</span>
                          </div>
                        )}
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-base font-bold text-secondary-900">{formatCurrency(effectivePrice)}</span>
                          {product.discountedPrice && <span className="text-xs text-secondary-400 line-through">{formatCurrency(product.price)}</span>}
                        </div>
                        <Button fullWidth size="sm" className="mt-3" disabled={product.stock === 0} onClick={() => addItem({ productId: product.id, quantity: 1 })}>
                          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
              <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}