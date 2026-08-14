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

/**
 * The four bands of the NOVE swatch — peach, tan, cream, sky — used everywhere in the
 * brand as a literal color reference rather than an abstract logo mark. Order here is
 * deliberate: it matches the swatch as photographed, top to bottom.
 */
const SWATCH = ['bg-primary-300', 'bg-secondary-300', 'bg-paper', 'bg-accent-200']

// ─── Fallback slides rendered when no banners are fetched yet ─────────────────
const FALLBACK_SLIDES = [
  {
    id: '1',
    eyebrow: 'New season',
    title: 'Cut from a different swatch',
    subtitle: 'Independent labels, curated by hand. Every piece traced back to the maker who cut it.',
    cta: 'Shop the edit',
    ctaLink: '/products',
  },
  {
    id: '2',
    eyebrow: "Women's edit",
    title: 'Fashion week, on your terms',
    subtitle: 'Exclusive drops from designers you won\u2019t find on every rack.',
    cta: 'Explore the collection',
    ctaLink: '/products?category=women',
  },
  {
    id: '3',
    eyebrow: 'Festival ready',
    title: 'Ethnic wear, reimagined',
    subtitle: 'Handpicked pieces for every occasion, from a hundred independent ateliers.',
    cta: 'Browse ethnic wear',
    ctaLink: '/products?category=ethnic',
  },
]

export function HeroBanner({ autoPlay = true, interval = 6000 }: HeroBannerProps) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const [mounted, setMounted] = useState(false)

  const total = FALLBACK_SLIDES.length

  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total])
  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total])

  useEffect(() => {
    // Triggers the page-load entrance sequence exactly once, a beat after mount so the
    // browser has a frame to paint the initial (pre-animation) state first.
    const raf = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (!autoPlay || paused) return
    const timer = setInterval(next, interval)
    return () => clearInterval(timer)
  }, [autoPlay, paused, interval, next])

  const touchStart = React.useRef<number | null>(null)
  const handleTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return
    const delta = e.changedTouches[0].clientX - touchStart.current
    if (Math.abs(delta) > 50) delta > 0 ? prev() : next()
    touchStart.current = null
  }

  const slide = FALLBACK_SLIDES[current]

  return (
    <section
      className="relative overflow-hidden bg-paper"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Featured promotions"
    >
      <div className="relative flex items-center min-h-[480px] md:min-h-[600px]">
        {/* Ambient swatch panels — soft, oversized color fields instead of a stock photo,
            drifting very slowly to give the hero a pulse without competing with the copy. */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -right-24 -top-32 w-[32rem] h-[32rem] rounded-full bg-primary-200/70 animate-[drift_18s_ease-in-out_infinite]" />
          <div className="absolute right-10 bottom-0 w-80 h-80 rounded-full bg-accent-200/60 animate-[drift_22s_ease-in-out_infinite_reverse]" />
          <div className="absolute -left-16 bottom-1/4 w-64 h-64 rounded-full bg-secondary-200/70 animate-[drift_14s_ease-in-out_infinite]" />
        </div>

        <div className="relative max-w-screen-xl mx-auto px-6 sm:px-10 py-16 w-full">
          <div className="max-w-2xl">
            {/* Swatch strip — the signature. Draws in band by band on first load, then
                sits still as a quiet underline for the eyebrow label. */}
            <div className="flex h-1.5 w-28 rounded-full overflow-hidden mb-6 ring-1 ring-ink/5">
              {SWATCH.map((color, i) => (
                <span
                  key={color + i}
                  className={clsx(color, 'flex-1 origin-left transition-transform duration-700 ease-out')}
                  style={{
                    transform: mounted ? 'scaleX(1)' : 'scaleX(0)',
                    transitionDelay: `${i * 120}ms`,
                  }}
                />
              ))}
            </div>

            <p
              className="text-xs font-semibold tracking-[0.2em] uppercase text-primary-700 transition-all duration-500 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(8px)',
                transitionDelay: '150ms',
              }}
            >
              {slide.eyebrow}
            </p>

            <h1
              key={slide.id}
              className="mt-3 text-4xl sm:text-5xl lg:text-[3.4rem] font-display font-semibold text-ink leading-[1.08] transition-all duration-500 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(14px)',
                transitionDelay: '230ms',
              }}
            >
              {slide.title}
            </h1>

            <p
              className="mt-4 text-lg text-ink-soft leading-relaxed max-w-xl transition-all duration-500 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(14px)',
                transitionDelay: '320ms',
              }}
            >
              {slide.subtitle}
            </p>

            <div
              className="flex flex-wrap gap-3 mt-8 transition-all duration-500 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(14px)',
                transitionDelay: '410ms',
              }}
            >
              <Link
                to={slide.ctaLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-ink text-paper font-semibold rounded-xl hover:bg-primary-700 active:scale-95 transition-all duration-150 shadow-card"
              >
                {slide.cta}
              </Link>
              <Link
                to="/seller/register"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-transparent text-ink font-semibold rounded-xl border border-ink/15 hover:border-ink/30 hover:bg-white/50 active:scale-95 transition-all duration-150"
              >
                Sell on NOVE
              </Link>
            </div>

            <div
              className="flex flex-wrap gap-8 mt-10 transition-all duration-500 ease-out"
              style={{
                opacity: mounted ? 1 : 0,
                transform: mounted ? 'translateY(0)' : 'translateY(14px)',
                transitionDelay: '490ms',
              }}
            >
              {[
                { value: '10K+', label: 'Products' },
                { value: '500+', label: 'Independent sellers' },
                { value: '4.8', label: 'Average rating' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-2xl font-display font-semibold text-ink">{value}</p>
                  <p className="text-sm text-ink-faint mt-0.5">{label}</p>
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
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 backdrop-blur-sm text-ink hover:bg-white transition-colors flex items-center justify-center shadow-tag"
            aria-label="Previous slide"
          >
            <MdChevronLeft size={22} />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/70 backdrop-blur-sm text-ink hover:bg-white transition-colors flex items-center justify-center shadow-tag"
            aria-label="Next slide"
          >
            <MdChevronRight size={22} />
          </button>

          {/* Swatch-band progress — each slide "spends" one color from the strip instead
              of a generic dot or bar, tying the carousel mechanic back to the signature. */}
          <div className="absolute bottom-0 left-0 w-full h-1.5 flex" role="tablist" aria-label="Slide progress">
            {FALLBACK_SLIDES.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={i === current}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setCurrent(i)}
                className={clsx(SWATCH[i % SWATCH.length], 'flex-1 relative overflow-hidden')}
              >
                {i === current && autoPlay && !paused && (
                  <span
                    key={current}
                    className="absolute inset-0 bg-ink/25 origin-left"
                    style={{ animation: `slideProgress ${interval}ms linear` }}
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}

      <style>{`
        @keyframes slideProgress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50%      { transform: translate(-16px, 12px) scale(1.04); }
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
  swatch: string
  emoji: string
}

const PROMO_CARDS: PromoCard[] = [
  { title: "Men's edit", subtitle: 'Smart casuals to formals', cta: 'Shop men', link: '/products?category=men', swatch: 'bg-primary-200', emoji: '\u{1F454}' },
  { title: "Women's edit", subtitle: 'Trending styles, every mood', cta: 'Shop women', link: '/products?category=women', swatch: 'bg-accent-200', emoji: '\u{1F457}' },
  { title: 'Kids & baby', subtitle: 'Cute, comfortable fits', cta: 'Shop kids', link: '/products?category=kids', swatch: 'bg-secondary-200', emoji: '\u{1F9D2}' },
]

export function PromoBannerRow() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {PROMO_CARDS.map((card, i) => (
        <Link
          key={card.title}
          to={card.link}
          className={clsx(
            'relative overflow-hidden rounded-2xl p-6 group border border-ink/5',
            card.swatch,
            'hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200',
          )}
          style={{ animationDelay: `${i * 80}ms` }}
        >
          <div className="absolute -right-3 -bottom-3 text-7xl opacity-25 group-hover:opacity-40 group-hover:scale-110 transition-all duration-300 select-none" aria-hidden="true">
            {card.emoji}
          </div>
          <p className="text-ink font-display font-semibold text-xl">{card.title}</p>
          <p className="text-ink-soft text-sm mt-1">{card.subtitle}</p>
          <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink bg-white/60 group-hover:bg-white px-3 py-1.5 rounded-lg transition-colors">
            {card.cta} &rarr;
          </div>
        </Link>
      ))}
    </div>
  )
}
