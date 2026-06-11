export interface CartItem {
  id: string
  productId: string
  productTitle: string
  productImageUrl?: string
  brand: string
  sellerShopName: string
  sellerId: string
  price: number
  discountedPrice?: number
  quantity: number
  size?: string
  color?: string
  stock: number
  deliveryCharge: number
  estimatedDeliveryDays: number
}

export interface Cart {
  id: string
  items: CartItem[]
  totalItems: number
  subtotal: number
  totalDeliveryCharge: number
  totalDiscount: number
  totalAmount: number
  couponCode?: string
  couponDiscount?: number
  updatedAt: string
}

export interface AddToCartRequest {
  productId: string
  quantity: number
  size?: string
  color?: string
}

export interface UpdateCartItemRequest {
  quantity: number
}

export interface ApplyCouponRequest {
  couponCode: string
}