import React from 'react'
import { clsx } from 'clsx'

type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const sizeMap: Record<SpinnerSize, string> = {
  xs: 'w-3 h-3 border',
  sm: 'w-4 h-4 border',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-2',
  xl: 'w-12 h-12 border-4',
}

interface SpinnerProps {
  size?: SpinnerSize
  className?: string
  color?: string
}

export function Spinner({ size = 'md', className, color }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={clsx(
        'rounded-full border-secondary-200 animate-spin',
        sizeMap[size],
        color ?? 'border-t-primary-600',
        className,
      )}
    />
  )
}

export function PageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="xl" />
        <p className="text-sm text-secondary-500 font-medium animate-pulse">Loading…</p>
      </div>
    </div>
  )
}

export function SectionLoader({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Spinner size="lg" />
      {message && <p className="text-sm text-secondary-500">{message}</p>}
    </div>
  )
}