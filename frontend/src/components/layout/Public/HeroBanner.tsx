import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { MdChevronLeft, MdChevronRight } from 'react-icons/md'
import type { Banner } from '@/types/admin.types'

interface HeroBannerProps {
  banners?: Banner[]
  autoPlay?: boolean
  interval?: number
}

// ─── Fallback slides rendered when no banners are fetched yet ─────────────────
const FALLBACK_SLIDES = [
  {
    id: '1',
    title: 'New Season Arrivals',
    subtitle: 'Discover the latest trends in fashion. Up to 50% off on selected styles.',
    cta: 'Shop Now',
    ctaLink: '/products',
    gradient: 'from-primary-900 via-primary-800 to-primary-700',
    accentColor: 'bg-primary-400',
    badge: '🔥 New Arrivals',
  },
  {
    id: '2',
    title: "Women's Fashion Week",
    subtitle: 'Exclusive collections from top designers. Limited time offers inside.',
    cta: 'Explore Collection',
    ctaLink: '/products?category=women',
    gradient: 'from-violet-900 via-purple-800 to-fuchsia-700',
    accentColor: 'bg-fuchsia-400',
    badge: '✨ Exclusive',
  },
  {
    id: '3',
    title: 'Ethnic Wear Festival',
    subtitle: 'Celebrate every occasion in style. Handpicked ethnic collections await.',
    cta: 'Browse Ethnic',
    ctaLink: '/products?category=ethnic',
    gradient: 'from-orange-900 via-amber-800 to-yellow-700',
    accentColor: 'bg-amber-400',
    badge: '🎉 Festival Special',
  },
]

export function HeroBanner({ banners, autoPlay = true, interval = 5000 }: HeroBannerProps) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused]   = useState(false)

  const total = FALLBACK_SLIDES.length

  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total])
  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total])

  useEffect(() => {
    if (!autoPlay || paused) return
    const timer = setInterval(next, interval)
    return () => clearInterval(timer)
  }, [autoPlay, paused, interval, next])

  // Touch / swipe
  const touchStart = React.useRef<number | null>(null)
  const handleTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX }
  const handleTouchEnd   = (e: React.TouchEvent) => {
    if (touchStart.current === null) return
    const delta = e.changedTouches[0].clientX - touchStart.current
    if (Math.abs(delta) > 50) delta > 0 ? prev() : next()
    touchStart.current = null
  }

  const slide = FALLBACK_SLIDES[current]

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured promotions"
    >
      {/* Slide */}
      <div
        key={slide.id}
        className={clsx(
          'relative bg-gradient-to-br flex items-center min-h-[420px] md:min-h-[520px]',
          slide.gradient,
          'animate-fade-in',
        )}
      >
        {/* Decorative circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className={clsx('absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10', slide.accentColor)} />
          <div className={clsx('absolute -bottom-10 -left-10 w-60 h-60 rounded-full opacity-10', slide.accentColor)} />
          <div className={clsx('absolute top-1/2 right-1/4 w-40 h-40 rounded-full opacity-5', slide.accentColor)} />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }} />
        </div>

        {/* Content */}
        <div className="relative max-w-screen-xl mx-auto px-6 sm:px-10 py-16 w-full">
          <div className="max-w-2xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm text-white text-sm font-medium mb-5 border border-white/20">
              {slide.badge}
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight">
              {slide.title}
            </h1>

            {/* Subtitle */}
            <p className="mt-4 text-lg text-white/80 leading-relaxed max-w-xl">
              {slide.subtitle}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                to={slide.ctaLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-secondary-900 font-semibold rounded-xl hover:bg-white/90 active:scale-95 transition-all duration-150 shadow-lg"
              >
                {slide.cta}
              </Link>
              <Link
                to="/seller/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/10 text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 active:scale-95 transition-all duration-150 backdrop-blur-sm"
              >
                Sell with Us
              </Link>
            </div>

            {/* Stats strip */}
            <div className="flex flex-wrap gap-8 mt-10">
              {[
                { value: '10K+', label: 'Products' },
                { value: '500+', label: 'Sellers' },
                { value: '4.8★', label: 'Rating' },
              ].map(({ value, label }) => (
                <div key={label} className="text-white">
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-sm text-white/60 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      {total > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors flex items-center justify-center"
            aria-label="Previous slide"
          >
            <MdChevronLeft size={24} />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white hover:bg-black/50 transition-colors flex items-center justify-center"
            aria-label="Next slide"
          >
            <MdChevronRight size={24} />
          </button>

          {/* Dot indicators */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {FALLBACK_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={clsx(
                  'rounded-full transition-all duration-300',
                  i === current ? 'w-8 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70',
                )}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
              />
            ))}
          </div>

          {/* Auto-play progress bar */}
          {autoPlay && !paused && (
            <div className="absolute bottom-0 left-0 h-0.5 bg-white/30 w-full overflow-hidden">
              <div
                key={current}
                className="h-full bg-white/80"
                style={{ animation: `slideProgress ${interval}ms linear` }}
              />
            </div>
          )}
        </>
      )}

      <style>{`
        @keyframes slideProgress {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </section>
  )
}

// ─── Secondary promotional banner row ─────────────────────────────────────────
interface PromoCard {
  title: string
  subtitle: string
  cta: string
  link: string
  gradient: string
  emoji: string
}

const PROMO_CARDS: PromoCard[] = [
  { title: "Men's Collection", subtitle: 'Smart casuals to formals', cta: 'Shop Men', link: '/products?category=men', gradient: 'from-blue-900 to-blue-700', emoji: '👔' },
  { title: "Women's Collection", subtitle: 'Trendy styles for every mood', cta: 'Shop Women', link: '/products?category=women', gradient: 'from-pink-900 to-rose-700', emoji: '👗' },
  { title: 'Kids & Baby', subtitle: 'Cute & comfortable fits', cta: 'Shop Kids', link: '/products?category=kids', gradient: 'from-teal-900 to-teal-700', emoji: '🧒' },
]

export function PromoBannerRow() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {PROMO_CARDS.map((card) => (
        <Link
          key={card.title}
          to={card.link}
          className={clsx(
            'relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 group',
            card.gradient,
            'hover:shadow-lg hover:scale-[1.01] transition-all duration-200',
          )}
        >
          <div className="absolute -right-4 -bottom-4 text-7xl opacity-20 group-hover:opacity-30 transition-opacity select-none" aria-hidden="true">
            {card.emoji}
          </div>
          <p className="text-white font-display font-bold text-xl">{card.title}</p>
          <p className="text-white/70 text-sm mt-1">{card.subtitle}</p>
          <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors">
            {card.cta} →
          </div>
        </Link>
      ))}
    </div>
  )
}