import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MdStore, MdShoppingCart, MdSearchOff } from 'react-icons/md'
import { useQuery } from '@tanstack/react-query'
import { searchService } from '@/services/searchService'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { StarRating } from '@/components/ui/StarRating'
import { usePagination } from '@/hooks/usePagination'
import { useCart } from '@/hooks/useCart'
import { formatCurrency, calculateDiscountPercent } from '@/lib/formatters'

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const { addItem } = useCart()
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(12)

  const { data, isLoading } = useQuery({
    queryKey: ['search', query, page],
    queryFn: async () => { const { data } = await searchService.search(query, page, size); return data.data },
    enabled: query.length > 0,
  })

  React.useEffect(() => { if (data) setMeta(data.products.totalPages, data.products.totalElements) }, [data, setMeta])

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-xl font-bold text-secondary-900">
        Search results for "<span className="text-primary-600">{query}</span>"
      </h1>
      <p className="text-sm text-secondary-500 mt-1">{totalElements} results found</p>

      {isLoading ? (
        <SectionLoader message="Searching…" />
      ) : !data || data.totalResults === 0 ? (
        <EmptyState icon={<MdSearchOff size={36} />} title="No results found" description={`We couldn't find anything matching "${query}". Try different keywords.`} />
      ) : (
        <div className="mt-6 space-y-8">
          {/* Matching shops */}
          {data.sellers.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-secondary-900 mb-3 flex items-center gap-2"><MdStore size={16} /> Shops</h2>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {data.sellers.map((s) => (
                  <Link key={s.id} to={`/shops/${s.id}`} className="bg-white rounded-xl border border-secondary-200 shadow-card p-3 min-w-[180px] hover:shadow-card-hover transition-shadow">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 font-bold mb-2">{s.shopName.charAt(0)}</div>
                    <p className="text-sm font-medium text-secondary-900 truncate">{s.shopName}</p>
                    <div className="flex items-center gap-1 mt-1"><StarRating value={s.shopRating} size={12} /><span className="text-2xs text-secondary-400">({s.totalReviews})</span></div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching products */}
          <section>
            <h2 className="text-sm font-semibold text-secondary-900 mb-3">Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {data.products.content.map((product) => {
                const effectivePrice = product.discountedPrice ?? product.price
                const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0
                return (
                  <div key={product.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow group">
                    <Link to={`/products/${product.id}`} className="block relative aspect-square bg-secondary-100 overflow-hidden">
                      {product.images?.[0] ? <img src={product.images[0].imageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" /> : <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>}
                      {discountPct > 0 && <span className="absolute top-2 left-2 bg-danger-500 text-white text-2xs font-bold px-2 py-1 rounded-full">{discountPct}% OFF</span>}
                    </Link>
                    <div className="p-4">
                      <Link to={`/products/${product.id}`}><p className="text-sm font-medium text-secondary-900 line-clamp-1 hover:text-primary-600">{product.title}</p></Link>
                      <p className="text-xs text-secondary-500 mt-0.5">{product.brand}</p>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-base font-bold text-secondary-900">{formatCurrency(effectivePrice)}</span>
                        {product.discountedPrice && <span className="text-xs text-secondary-400 line-through">{formatCurrency(product.price)}</span>}
                      </div>
                      <Button fullWidth size="sm" className="mt-3" icon={<MdShoppingCart size={14} />} disabled={product.stock === 0} onClick={() => addItem({ productId: product.id, quantity: 1 })}>
                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
            <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
          </section>
        </div>
      )}
    </div>
  )
}