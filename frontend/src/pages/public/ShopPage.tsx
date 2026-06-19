import React from 'react'
import { useParams, Link } from 'react-router-dom'
import { MdLocationOn, MdStore, MdShoppingCart } from 'react-icons/md'
import { useQuery } from '@tanstack/react-query'
import { sellerService } from '@/services/sellerService'
import { useSellerProducts } from '@/hooks/useProducts'
import { StarRating } from '@/components/ui/StarRating'
import { SectionLoader } from '@/components/ui/Spinner'
import { Pagination } from '@/components/ui/Pagination'
import { Button } from '@/components/ui/Button'
import { usePagination } from '@/hooks/usePagination'
import { useCart } from '@/hooks/useCart'
import { formatCurrency, calculateDiscountPercent, getInitials } from '@/lib/formatters'

export default function ShopPage() {
  const { id } = useParams<{ id: string }>()
  const { addItem } = useCart()
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(12)

  const { data: seller, isLoading: sellerLoading } = useQuery({
    queryKey: ['seller-public', id],
    queryFn: async () => { const { data } = await sellerService.getPublicProfile(id!); return data.data },
    enabled: !!id,
  })

  const { data: products, isLoading: productsLoading } = useSellerProducts({ sellerId: id, page, size_per_page: size } as any)

  React.useEffect(() => { if (products) setMeta(products.totalPages, products.totalElements) }, [products, setMeta])

  if (sellerLoading) return <SectionLoader message="Loading shop…" />
  if (!seller) return <div className="text-center py-20 text-secondary-500">Shop not found.</div>

  return (
    <div>
      {/* Shop header */}
      <div className="bg-gradient-to-br from-secondary-900 to-secondary-800 text-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center text-2xl font-bold overflow-hidden border-2 border-white/20 shrink-0">
              {seller.shopLogoUrl ? <img src={seller.shopLogoUrl} alt={seller.shopName} className="w-full h-full object-cover" /> : getInitials(seller.shopName)}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">{seller.shopName}</h1>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1.5">
                  <StarRating value={seller.shopRating} size={15} />
                  <span className="text-sm text-white/70">({seller.totalReviews} reviews)</span>
                </div>
                <span className="flex items-center gap-1 text-sm text-white/70">
                  <MdLocationOn size={14} /> {seller.businessCity}, {seller.businessState}
                </span>
              </div>
              {seller.shopDescription && <p className="text-sm text-white/70 mt-2 max-w-xl">{seller.shopDescription}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-secondary-900 flex items-center gap-2">
            <MdStore size={20} className="text-primary-600" /> Products ({totalElements})
          </h2>
        </div>

        {productsLoading ? (
          <SectionLoader />
        ) : !products?.content?.length ? (
          <div className="text-center py-16 text-secondary-400">This seller has no products listed yet.</div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.content.map((product) => {
                const effectivePrice = product.discountedPrice ?? product.price
                const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0
                return (
                  <div key={product.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow group">
                    <Link to={`/products/${product.id}`} className="block relative aspect-square bg-secondary-100 overflow-hidden">
                      {product.images?.[0] ? (
                        <img src={product.images[0].imageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>}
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
          </>
        )}
      </div>
    </div>
  )
}