import React from 'react'
import { Link } from 'react-router-dom'
import { MdArrowForward } from 'react-icons/md'
import { HeroBanner, PromoBannerRow } from '@/components/layout/Public/HeroBanner'
import { useFeaturedProducts } from '@/hooks/useProducts'
import { SectionLoader } from '@/components/ui/Spinner'
import { StarRating } from '@/components/ui/StarRating'
import { formatCurrency, calculateDiscountPercent } from '@/lib/formatters'

function ProductCard({ product }: { product: any }) {
  const effectivePrice = product.discountedPrice ?? product.price
  const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0

  return (
    <Link
      to={`/products/${product.id}`}
      className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow group"
    >
      <div className="relative aspect-square bg-secondary-100 overflow-hidden">
        {product.images?.[0] ? (
          <img src={product.images[0].imageUrl} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl">👗</div>
        )}
        {discountPct > 0 && (
          <span className="absolute top-2 left-2 bg-danger-500 text-white text-2xs font-bold px-2 py-1 rounded-full">{discountPct}% OFF</span>
        )}
      </div>
      <div className="p-4">
        <p className="text-sm font-medium text-secondary-900 line-clamp-1">{product.title}</p>
        <p className="text-xs text-secondary-500 mt-0.5">{product.brand}</p>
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
      </div>
    </Link>
  )
}

export default function HomePage() {
  const { data: featured, isLoading } = useFeaturedProducts(8)

  return (
    <div>
      <HeroBanner />

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        <PromoBannerRow />

        {/* Featured products */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl font-bold text-secondary-900">Featured Products</h2>
              <p className="text-sm text-secondary-500 mt-0.5">Hand-picked styles trending right now</p>
            </div>
            <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
              View all <MdArrowForward size={14} />
            </Link>
          </div>

          {isLoading ? (
            <SectionLoader />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {(featured ?? []).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* Seller CTA */}
        <section className="bg-gradient-to-br from-secondary-900 to-secondary-800 rounded-2xl p-8 sm:p-10 text-center text-white relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-primary-600/20" />
          <h2 className="text-2xl font-display font-bold relative">Start Selling on FashionHub</h2>
          <p className="text-secondary-300 mt-2 max-w-lg mx-auto relative">
            Join thousands of sellers reaching millions of fashion-conscious customers across India.
          </p>
          <Link
            to="/seller/register"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-primary-600 hover:bg-primary-700 rounded-xl font-semibold transition-colors relative"
          >
            Register as a Seller <MdArrowForward size={18} />
          </Link>
        </section>
      </div>
    </div>
  )
}