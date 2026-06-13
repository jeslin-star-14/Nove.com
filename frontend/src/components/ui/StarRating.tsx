import React, { useState } from 'react'
import { clsx } from 'clsx'
import { MdStar, MdStarBorder, MdStarHalf } from 'react-icons/md'

interface StarRatingProps {
  value: number
  max?: number
  size?: number
  readOnly?: boolean
  onChange?: (value: number) => void
  showValue?: boolean
  className?: string
}

export function StarRating({
  value, max = 5, size = 18, readOnly = true,
  onChange, showValue = false, className,
}: StarRatingProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const display = hovered ?? value

  return (
    <div className={clsx('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }, (_, i) => {
        const starVal = i + 1
        const filled  = display >= starVal
        const half    = !filled && display >= starVal - 0.5

        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => !readOnly && onChange?.(starVal)}
            onMouseEnter={() => !readOnly && setHovered(starVal)}
            onMouseLeave={() => !readOnly && setHovered(null)}
            className={clsx(
              'focus:outline-none transition-transform',
              !readOnly && 'cursor-pointer hover:scale-110',
              readOnly && 'cursor-default',
            )}
            aria-label={`${starVal} star`}
          >
            {filled ? (
              <MdStar size={size} className="text-accent-400" />
            ) : half ? (
              <MdStarHalf size={size} className="text-accent-400" />
            ) : (
              <MdStarBorder size={size} className="text-secondary-300" />
            )}
          </button>
        )
      })}
      {showValue && (
        <span className="ml-1.5 text-sm font-medium text-secondary-600">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  )
}