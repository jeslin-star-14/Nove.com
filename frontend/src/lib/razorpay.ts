import { RAZORPAY_KEY } from './constants'

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

export interface RazorpayOptions {
  key: string
  amount: number          // paise (₹1 = 100 paise)
  currency: string
  name: string
  description?: string
  image?: string
  order_id: string
  handler: (response: RazorpayPaymentResponse) => void
  prefill?: {
    name?: string
    email?: string
    contact?: string
  }
  notes?: Record<string, string>
  theme?: { color?: string }
  modal?: {
    ondismiss?: () => void
    confirm_close?: boolean
  }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

export interface RazorpayInstance {
  open(): void
  close(): void
  on(event: string, handler: () => void): void
}

/** Dynamically loads the Razorpay checkout script once */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export interface InitiatePaymentOptions {
  orderId: string           // Razorpay order id from backend
  amount: number            // amount in paise
  currency?: string
  orderCode: string
  customerName: string
  customerEmail: string
  customerPhone: string
  onSuccess: (response: RazorpayPaymentResponse) => void
  onDismiss?: () => void
}

/** Opens Razorpay checkout modal after ensuring script is loaded */
export async function initiateRazorpayPayment(opts: InitiatePaymentOptions): Promise<void> {
  const loaded = await loadRazorpayScript()
  if (!loaded) throw new Error('Razorpay SDK failed to load. Check your internet connection.')

  const options: RazorpayOptions = {
    key: RAZORPAY_KEY,
    amount: opts.amount,
    currency: opts.currency ?? 'INR',
    name: 'FashionHub',
    description: `Order #${opts.orderCode}`,
    image: '/logo.svg',
    order_id: opts.orderId,
    handler: opts.onSuccess,
    prefill: {
      name: opts.customerName,
      email: opts.customerEmail,
      contact: opts.customerPhone,
    },
    notes: { orderCode: opts.orderCode },
    theme: { color: '#db2777' },
    modal: {
      ondismiss: opts.onDismiss,
      confirm_close: true,
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.open()
}