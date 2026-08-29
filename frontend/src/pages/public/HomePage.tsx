import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MdArrowForward } from 'react-icons/md'
import { HeroBanner, PromoBannerRow } from '@/components/layout/Public/HeroBanner'
import { useFeaturedProducts } from '@/hooks/useProducts'
import { SectionLoader } from '@/components/ui/Spinner'
import { StarRating } from '@/components/ui/StarRating'
import { formatCurrency, calculateDiscountPercent } from '@/lib/formatters'
import type { Product } from '@/types/product.types'

/**
 * Reveals its children once they scroll into view, rather than animating everything on
 * mount — the hero already owns the page-load moment (see HeroBanner), so sections
 * further down earn their motion by being scrolled to, not by racing to appear at once.
 */
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect() } },
      { threshold: 0.15 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className="transition-all duration-700 ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

function ProductCard({ product, index }: { product: any; index: number }) {
  const effectivePrice = product.discountedPrice ?? product.price
  const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0

  return (
    <Reveal delay={(index % 4) * 60}>
      <Link
        to={`/products/${product.id}`}
        className="block bg-white rounded-2xl border border-ink/5 shadow-card overflow-hidden hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 group"
      >
        <div className="relative aspect-square bg-paper-dim overflow-hidden">
          {product.images?.[0] ? (
            <img
              src={product.images[0].imageUrl}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl">{'\u{1F457}'}</div>
          )}
          {discountPct > 0 && (
            <span className="absolute top-2 left-2 bg-primary-600 text-white text-2xs font-bold px-2 py-1 rounded-full">
              {discountPct}% OFF
            </span>
          )}
        </div>
        <div className="p-4">
          <p className="text-sm font-medium text-ink line-clamp-1">{product.title}</p>
          <p className="text-xs text-ink-faint mt-0.5">{product.brand}</p>
          {product.totalReviews > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5">
              <StarRating value={product.averageRating} size={12} />
              <span className="text-2xs text-ink-faint">({product.totalReviews})</span>
            </div>
          )}
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-base font-bold text-ink">{formatCurrency(effectivePrice)}</span>
            {product.discountedPrice && (
              <span className="text-xs text-ink-faint line-through">{formatCurrency(product.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </Reveal>
  )
}

export default function HomePage() {
  const { data: featured, isLoading } = useFeaturedProducts(8)

  return (
    <div>
      <HeroBanner />

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10 space-y-14">
        <Reveal>
          <PromoBannerRow />
        </Reveal>

        {/* Featured products */}
        <section>
          <Reveal>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-display font-semibold text-ink">Featured picks</h2>
                <p className="text-sm text-ink-faint mt-0.5">Hand-picked styles trending right now</p>
              </div>
              <Link to="/products" className="text-sm text-primary-700 hover:text-primary-800 font-medium flex items-center gap-1">
                View all <MdArrowForward size={14} />
              </Link>
            </div>
          </Reveal>

          {isLoading ? (
            <SectionLoader />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {(featured ?? []).map((product: Product, i: number) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </section>

        {/* Seller CTA — recolored to the swatch, with the same signature strip as the hero */}
        <Reveal>
          <section className="relative overflow-hidden rounded-2xl p-8 sm:p-10 text-center bg-ink">
            <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-primary-500/20" />
            <div className="absolute -left-10 -bottom-10 w-56 h-56 rounded-full bg-accent-500/10" />

            <div className="flex h-1.5 w-24 rounded-full overflow-hidden mx-auto mb-6 relative">
              <span className="flex-1 bg-primary-300" />
              <span className="flex-1 bg-secondary-300" />
              <span className="flex-1 bg-paper" />
              <span className="flex-1 bg-accent-200" />
            </div>

            <h2 className="text-2xl font-display font-semibold text-paper relative">Start selling on NOVE</h2>
            <p className="text-paper/70 mt-2 max-w-lg mx-auto relative">
              Join hundreds of independent labels reaching fashion-conscious customers across India.
            </p>
            <Link
              to="/seller/register"
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-primary-400 hover:bg-primary-300 text-ink rounded-xl font-semibold transition-colors relative"
            >
              Register as a seller <MdArrowForward size={18} />
            </Link>
          </section>
        </Reveal>
      </div>
    </div>
  )
}
