import React from 'react'
import { clsx } from 'clsx'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning'
type Size    = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:   'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm focus:ring-primary-500',
  secondary: 'bg-secondary-800 text-white hover:bg-secondary-900 active:bg-secondary-950 shadow-sm focus:ring-secondary-500',
  outline:   'border border-secondary-300 text-secondary-700 bg-white hover:bg-secondary-50 active:bg-secondary-100 focus:ring-secondary-400',
  ghost:     'text-secondary-700 hover:bg-secondary-100 active:bg-secondary-200 focus:ring-secondary-400',
  danger:    'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 shadow-sm focus:ring-danger-500',
  success:   'bg-success-600 text-white hover:bg-success-700 active:bg-success-700 shadow-sm focus:ring-success-500',
  warning:   'bg-accent-500 text-white hover:bg-accent-600 active:bg-accent-700 shadow-sm focus:ring-accent-400',
}

const sizeClasses: Record<Size, string> = {
  xs: 'h-7  px-2.5 text-xs  gap-1',
  sm: 'h-8  px-3   text-sm  gap-1.5',
  md: 'h-10 px-4   text-sm  gap-2',
  lg: 'h-11 px-5   text-base gap-2',
  xl: 'h-12 px-6   text-base gap-2.5',
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      disabled,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={clsx(
          'inline-flex items-center justify-center font-medium rounded-lg',
          'transition-all duration-150 ease-in-out',
          'focus:outline-none focus:ring-2 focus:ring-offset-2',
          'select-none whitespace-nowrap',
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && 'w-full',
          isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className,
        )}
        {...props}
      >
        {loading ? (
          <AiOutlineLoading3Quarters className="animate-spin shrink-0" size={size === 'xs' ? 12 : 16} />
        ) : (
          icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
        )}
        {children && <span>{children}</span>}
        {!loading && icon && iconPosition === 'right' && (
          <span className="shrink-0">{icon}</span>
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'