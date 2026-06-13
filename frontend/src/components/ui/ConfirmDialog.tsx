import React from 'react'
import { MdWarningAmber, MdErrorOutline, MdInfoOutline, MdCheckCircleOutline } from 'react-icons/md'
import { clsx } from 'clsx'
import { Button } from './Button'

type DialogVariant = 'danger' | 'warning' | 'info' | 'success'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string | React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: DialogVariant
  loading?: boolean
  /** Optional extra content rendered below description */
  children?: React.ReactNode
}

const variantConfig: Record<
  DialogVariant,
  { icon: React.ElementType; iconBg: string; iconColor: string; btnVariant: 'danger' | 'warning' | 'primary' | 'success' }
> = {
  danger:  { icon: MdErrorOutline,      iconBg: 'bg-danger-50',  iconColor: 'text-danger-600',  btnVariant: 'danger'   },
  warning: { icon: MdWarningAmber,      iconBg: 'bg-accent-50',  iconColor: 'text-accent-600',  btnVariant: 'warning'  },
  info:    { icon: MdInfoOutline,       iconBg: 'bg-info-50',    iconColor: 'text-info-600',    btnVariant: 'primary'  },
  success: { icon: MdCheckCircleOutline, iconBg: 'bg-success-50', iconColor: 'text-success-600', btnVariant: 'success'  },
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  children,
}: ConfirmDialogProps) {
  if (!isOpen) return null

  const { icon: Icon, iconBg, iconColor, btnVariant } = variantConfig[variant]

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    if (e.key === 'Enter' && !loading) onConfirm()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onKeyDown={handleKeyDown}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={!loading ? onClose : undefined}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-modal animate-slide-up overflow-hidden">
        <div className="p-6">
          {/* Icon */}
          <div className={clsx('w-12 h-12 rounded-full flex items-center justify-center mb-4', iconBg)}>
            <Icon size={24} className={iconColor} />
          </div>

          {/* Content */}
          <h2
            id="confirm-dialog-title"
            className="text-base font-semibold text-secondary-900"
          >
            {title}
          </h2>
          <div
            id="confirm-dialog-desc"
            className="mt-2 text-sm text-secondary-500 leading-relaxed"
          >
            {typeof description === 'string' ? <p>{description}</p> : description}
          </div>

          {children && <div className="mt-4">{children}</div>}

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onClick={onClose}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
            <Button
              variant={btnVariant}
              size="sm"
              fullWidth
              onClick={onConfirm}
              loading={loading}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Inline variant (no portal) used inside modals ───────────────────────────
interface InlineConfirmProps {
  message: string
  onConfirm: () => void
  onCancel: () => void
  confirmLabel?: string
  cancelLabel?: string
  loading?: boolean
  variant?: DialogVariant
}

export function InlineConfirm({
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Yes, proceed',
  cancelLabel = 'Cancel',
  loading = false,
  variant = 'danger',
}: InlineConfirmProps) {
  const { iconBg, iconColor } = variantConfig[variant]
  return (
    <div className={clsx('rounded-xl border p-4', iconBg, 'border-secondary-200')}>
      <p className="text-sm text-secondary-700 mb-3">{message}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="xs" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant={variantConfig[variant].btnVariant} size="xs" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  )
}