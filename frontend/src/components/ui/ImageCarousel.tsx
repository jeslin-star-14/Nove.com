import React, { useState, useCallback, useRef, useEffect } from 'react'
import { clsx } from 'clsx'
import {
  MdChevronLeft,
  MdChevronRight,
  MdZoomIn,
  MdClose,
  MdZoomOut,
} from 'react-icons/md'
import { MdOutlinePhotoSizeSelectActual } from 'react-icons/md'

interface CarouselImage {
  url: string
  altText?: string
  isPrimary?: boolean
}

interface ImageCarouselProps {
  images: CarouselImage[]
  aspectRatio?: '1/1' | '4/3' | '3/4' | '16/9'
  className?: string
  /** Show a separate thumbnail strip below the main image */
  showThumbnails?: boolean
  /** Allow fullscreen zoom lightbox */
  allowZoom?: boolean
}

const aspectClasses: Record<string, string> = {
  '1/1':  'aspect-square',
  '4/3':  'aspect-[4/3]',
  '3/4':  'aspect-[3/4]',
  '16/9': 'aspect-video',
}

export function ImageCarousel({
  images,
  aspectRatio = '1/1',
  className,
  showThumbnails = true,
  allowZoom = true,
}: ImageCarouselProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)

  const total = images.length
  const safeIdx = Math.min(activeIdx, total - 1)

  const prev = useCallback(() => setActiveIdx((i) => (i - 1 + total) % total), [total])
  const next = useCallback(() => setActiveIdx((i) => (i + 1) % total), [total])

  // Keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape') { setLightboxOpen(false); setZoomed(false) }
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [lightboxOpen, prev, next])

  // Touch/swipe support
  const touchStartX = useRef<number | null>(null)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 50) delta > 0 ? prev() : next()
    touchStartX.current = null
  }

  if (!images.length) {
    return (
      <div className={clsx('flex items-center justify-center bg-secondary-100 rounded-2xl', aspectClasses[aspectRatio], className)}>
        <MdOutlinePhotoSizeSelectActual size={48} className="text-secondary-300" />
      </div>
    )
  }

  return (
    <>
      {/* ── Main image ── */}
      <div className={clsx('relative group select-none', className)}>
        <div
          ref={mainRef}
          className={clsx('relative overflow-hidden rounded-2xl bg-secondary-50', aspectClasses[aspectRatio])}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={images[safeIdx].url}
            alt={images[safeIdx].altText ?? `Product image ${safeIdx + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300"
            draggable={false}
          />

          {/* Zoom button */}
          {allowZoom && (
            <button
              onClick={() => { setLightboxOpen(true); setZoomed(false) }}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-secondary-600 shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hover:text-primary-600"
              aria-label="Zoom image"
            >
              <MdZoomIn size={20} />
            </button>
          )}

          {/* Prev/Next arrows */}
          {total > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-secondary-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hover:text-primary-600"
                aria-label="Previous image"
              >
                <MdChevronLeft size={22} />
              </button>
              <button
                onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-secondary-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white hover:text-primary-600"
                aria-label="Next image"
              >
                <MdChevronRight size={22} />
              </button>
            </>
          )}

          {/* Dot indicators */}
          {total > 1 && !showThumbnails && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIdx(i)}
                  className={clsx(
                    'rounded-full transition-all duration-200',
                    i === safeIdx ? 'w-5 h-1.5 bg-primary-600' : 'w-1.5 h-1.5 bg-white/60 hover:bg-white',
                  )}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          )}

          {/* Counter badge */}
          {total > 1 && (
            <div className="absolute bottom-3 right-3 text-xs font-medium bg-black/40 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
              {safeIdx + 1} / {total}
            </div>
          )}
        </div>

        {/* ── Thumbnails ── */}
        {showThumbnails && total > 1 && (
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={clsx(
                  'w-16 h-16 rounded-xl overflow-hidden shrink-0 transition-all duration-150',
                  i === safeIdx
                    ? 'ring-2 ring-primary-500 ring-offset-1 opacity-100'
                    : 'opacity-60 hover:opacity-90 ring-1 ring-secondary-200',
                )}
                aria-label={`View image ${i + 1}`}
                aria-current={i === safeIdx ? 'true' : undefined}
              >
                <img
                  src={img.url}
                  alt={img.altText ?? `Thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 animate-fade-in"
          onClick={() => { setLightboxOpen(false); setZoomed(false) }}
        >
          {/* Controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={(e) => { e.stopPropagation(); setZoomed((z) => !z) }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
            >
              {zoomed ? <MdZoomOut size={22} /> : <MdZoomIn size={22} />}
            </button>
            <button
              onClick={() => { setLightboxOpen(false); setZoomed(false) }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              aria-label="Close lightbox"
            >
              <MdClose size={22} />
            </button>
          </div>

          {/* Image */}
          <div
            className={clsx(
              'relative max-w-5xl max-h-[90vh] w-full h-full flex items-center justify-center px-16',
              zoomed && 'overflow-auto',
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[safeIdx].url}
              alt={images[safeIdx].altText ?? `Product image ${safeIdx + 1}`}
              className={clsx(
                'object-contain transition-transform duration-300 rounded-xl',
                zoomed ? 'max-h-none scale-150 cursor-zoom-out' : 'max-h-[85vh] w-auto cursor-zoom-in',
              )}
              onClick={() => setZoomed((z) => !z)}
              draggable={false}
            />
          </div>

          {/* Prev / Next */}
          {total > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prev() }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                aria-label="Previous"
              >
                <MdChevronLeft size={28} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); next() }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
                aria-label="Next"
              >
                <MdChevronRight size={28} />
              </button>
            </>
          )}

          {/* Lightbox thumbnails */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((img, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setActiveIdx(i) }}
                className={clsx(
                  'w-12 h-12 rounded-lg overflow-hidden transition-all duration-150',
                  i === safeIdx ? 'ring-2 ring-primary-400 opacity-100' : 'opacity-50 hover:opacity-80',
                )}
              >
                <img src={img.url} alt="" className="w-full h-full object-cover" draggable={false} />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}