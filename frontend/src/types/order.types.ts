export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUND_INITIATED'
  | 'REFUNDED'

export type PaymentMethod = 'RAZORPAY' | 'CASH_ON_DELIVERY' | 'UPI' | 'CARD' | 'NET_BANKING'
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED'

export interface OrderItem {
  id: string
  productId: string
  productTitle: string
  productImageUrl?: string
  brand: string
  size?: string
  color?: string
  quantity: number
  unitPrice: number
  discountedPrice?: number
  totalPrice: number
  sellerId: string
  sellerShopName: string
}

export interface OrderTimeline {
  status: OrderStatus
  timestamp: string
  note?: string
}

export interface Order {
  id: string
  orderCode: string
  items: OrderItem[]
  deliveryAddress: {
    fullName: string
    mobileNumber: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    pincode: string
  }
  subtotal: number
  deliveryCharge: number
  discount: number
  taxAmount: number
  totalAmount: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  couponCode?: string
  razorpayOrderId?: string
  razorpayPaymentId?: string
  timeline: OrderTimeline[]
  estimatedDelivery?: string
  trackingNumber?: string
  notes?: string
  createdAt: string
  updatedAt: string
  customerId: string
  customerName: string
  customerEmail: string
}

export interface CreateOrderRequest {
  addressId: string
  items: { productId: string; quantity: number; size?: string; color?: string }[]
  paymentMethod: PaymentMethod
  couponCode?: string
  notes?: string
}

export interface CheckoutSummary {
  items: OrderItem[]
  subtotal: number
  deliveryCharge: number
  discount: number
  taxAmount: number
  totalAmount: number
  estimatedDelivery: string
  couponDiscount?: number
  couponCode?: string
}