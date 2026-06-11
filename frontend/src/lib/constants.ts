export const APP_NAME = 'FashionHub'
export const APP_TAGLINE = "India's Premier Fashion Marketplace"

export const ROLES = {
  ADMIN: 'ROLE_SUPER_ADMIN',
  SELLER: 'ROLE_SELLER',
  CUSTOMER: 'ROLE_CUSTOMER',
} as const

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUND_INITIATED: 'Refund Initiated',
  REFUNDED: 'Refunded',
}

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  ACCEPTED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  PACKED: 'bg-indigo-100 text-indigo-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  REFUND_INITIATED: 'bg-pink-100 text-pink-800',
  REFUNDED: 'bg-gray-100 text-gray-800',
}

export const SELLER_STATUS_LABELS: Record<string, string> = {
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  ACTIVE: 'Active',
  BLOCKED: 'Blocked',
  SUSPENDED: 'Suspended',
}

export const SELLER_STATUS_COLORS: Record<string, string> = {
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ACTIVE: 'bg-green-100 text-green-800',
  BLOCKED: 'bg-red-100 text-red-800',
  SUSPENDED: 'bg-orange-100 text-orange-800',
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  RAZORPAY: 'Online Payment',
  CASH_ON_DELIVERY: 'Cash on Delivery',
  UPI: 'UPI',
  CARD: 'Card',
  NET_BANKING: 'Net Banking',
}

export const BUSINESS_TYPE_LABELS: Record<string, string> = {
  SOLE_PROPRIETORSHIP: 'Sole Proprietorship',
  PARTNERSHIP: 'Partnership',
  PRIVATE_LIMITED_COMPANY: 'Private Limited Company',
  PUBLIC_LIMITED_COMPANY: 'Public Limited Company',
  LLP: 'Limited Liability Partnership',
  ONE_PERSON_COMPANY: 'One Person Company',
  OTHERS: 'Others',
}

export const SORT_OPTIONS = [
  { label: 'Newest First', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Most Popular', value: 'popular' },
]

export const PAGE_SIZES = [12, 24, 48, 96]

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
]

export const ORDER_TRACKING_STEPS = [
  { status: 'PENDING', label: 'Order Placed', icon: 'FiShoppingBag' },
  { status: 'CONFIRMED', label: 'Confirmed', icon: 'FiCheckCircle' },
  { status: 'PACKED', label: 'Packed', icon: 'FiPackage' },
  { status: 'SHIPPED', label: 'Shipped', icon: 'FiTruck' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: 'FiNavigation' },
  { status: 'DELIVERED', label: 'Delivered', icon: 'FiHome' },
]

export const MAX_PRODUCT_IMAGES = 6
export const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY ?? ''
export const SUBSCRIPTION_GRACE_DAYS = 7