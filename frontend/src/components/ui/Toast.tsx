/**
 * Toast.tsx
 *
 * Centralised toast configuration and custom toast components built on
 * react-hot-toast. Import `toast` from react-hot-toast everywhere else in
 * the app — this file wires up the <Toaster /> provider and exposes
 * typed helper functions for consistent messaging.
 */

import React from 'react'
import { Toaster, toast as _toast, type Toast } from 'react-hot-toast'
import { clsx } from 'clsx'
import {
  MdCheckCircleOutline,
  MdErrorOutline,
  MdInfoOutline,
  MdWarningAmber,
  MdClose,
} from 'react-icons/md'
import { AiOutlineLoading3Quarters } from 'react-icons/ai'

// ─── Re-export toast so the app uses a single import path ────────────────────
export { _toast as toast }

// ─── Toaster provider — render once in App.tsx ───────────────────────────────
export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      gutter={8}
      containerStyle={{ top: 80 }}
      toastOptions={{
        duration: 4000,
        style: { background: 'transparent', boxShadow: 'none', padding: 0, margin: 0 },
      }}
    >
      {(t) => <CustomToast t={t} />}
    </Toaster>
  )
}

// ─── Icon map ─────────────────────────────────────────────────────────────────
const iconMap = {
  success: { Icon: MdCheckCircleOutline, bg: 'bg-success-50', border: 'border-success-200', text: 'text-success-700', icon: 'text-success-600' },
  error:   { Icon: MdErrorOutline,       bg: 'bg-danger-50',  border: 'border-danger-200',  text: 'text-danger-700',  icon: 'text-danger-600'  },
  loading: { Icon: AiOutlineLoading3Quarters, bg: 'bg-secondary-50', border: 'border-secondary-200', text: 'text-secondary-700', icon: 'text-secondary-500' },
  blank:   { Icon: MdInfoOutline,        bg: 'bg-info-50',    border: 'border-blue-200',    text: 'text-blue-700',    icon: 'text-blue-600'    },
  custom:  { Icon: MdInfoOutline,        bg: 'bg-info-50',    border: 'border-blue-200',    text: 'text-blue-700',    icon: 'text-blue-600'    },
}

// ─── Custom toast card ────────────────────────────────────────────────────────
function CustomToast({ t }: { t: Toast }) {
  const type = t.type as keyof typeof iconMap
  const cfg  = iconMap[type] ?? iconMap.blank
  const { Icon } = cfg

  const message = typeof t.message === 'function'
    ? (t.message as () => React.ReactNode)()
    : t.message

  return (
    <div
      className={clsx(
        'flex items-start gap-3 w-80 max-w-[90vw] px-4 py-3.5 rounded-xl border shadow-dropdown',
        'transition-all duration-300',
        cfg.bg,
        cfg.border,
        t.visible ? 'animate-slide-down opacity-100' : 'opacity-0 translate-y-[-8px]',
      )}
      role="alert"
      aria-live="assertive"
    >
      <Icon
        size={20}
        className={clsx('shrink-0 mt-0.5', cfg.icon, type === 'loading' && 'animate-spin')}
      />
      <p className={clsx('flex-1 text-sm font-medium leading-snug', cfg.text)}>
        {message as React.ReactNode}
      </p>
      <button
        onClick={() => _toast.dismiss(t.id)}
        className={clsx('shrink-0 p-0.5 rounded opacity-60 hover:opacity-100 transition-opacity', cfg.text)}
        aria-label="Dismiss notification"
      >
        <MdClose size={16} />
      </button>
    </div>
  )
}

// ─── Typed toast helpers ──────────────────────────────────────────────────────

/** Show a success notification */
export const toastSuccess = (msg: string, opts?: Parameters<typeof _toast>[1]) =>
  _toast.success(msg, opts)

/** Show an error notification */
export const toastError = (msg: string, opts?: Parameters<typeof _toast>[1]) =>
  _toast.error(msg, opts)

/** Show an info notification */
export const toastInfo = (msg: string, opts?: Parameters<typeof _toast>[1]) =>
  _toast(msg, opts)

/** Show a warning notification */
export const toastWarning = (msg: string) =>
  _toast(
    (t) => (
      <div className="flex items-start gap-3">
        <MdWarningAmber size={20} className="text-accent-600 shrink-0 mt-0.5" />
        <p className="text-sm font-medium text-accent-800">{msg}</p>
        <button onClick={() => _toast.dismiss(t.id)} className="ml-auto">
          <MdClose size={15} className="text-accent-500" />
        </button>
      </div>
    ),
    { style: { background: '#fef9c3', border: '1px solid #fde68a', borderRadius: '12px', padding: '12px 16px' } },
  )

/**
 * Promise toast: shows loading → resolves to success / error.
 *
 * @example
 * toastPromise(apiCall(), {
 *   loading: 'Saving…',
 *   success: 'Saved!',
 *   error: (e) => e.message,
 * })
 */
export function toastPromise<T>(
  promise: Promise<T>,
  messages: { loading: string; success: string | ((data: T) => string); error: string | ((err: unknown) => string) },
): Promise<T> {
  return _toast.promise(promise, messages)
}