export type SellerStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'ACTIVE'
  | 'BLOCKED'
  | 'SUSPENDED'

export type BusinessType =
  | 'SOLE_PROPRIETORSHIP'
  | 'PARTNERSHIP'
  | 'PRIVATE_LIMITED_COMPANY'
  | 'PUBLIC_LIMITED_COMPANY'
  | 'LLP'
  | 'ONE_PERSON_COMPANY'
  | 'OTHERS'

export interface SellerProfile {
  id: string
  userId: string
  shopName: string
  shopLogoUrl?: string
  shopDescription?: string
  shopRating: number
  totalReviews: number
  businessAddress: string
  businessCity: string
  businessState: string
  businessPincode: string
  businessType: BusinessType
  gstNumber?: string
  panNumber?: string
  businessRegistrationNumber?: string
  bankAccountHolderName?: string
  bankAccountNumber?: string
  bankIfscCode?: string
  bankName?: string
  identityProofUrl?: string
  gstCertificateUrl?: string
  shopRegistrationUrl?: string
  businessProofUrl?: string
  bankProofUrl?: string
  status: SellerStatus
  rejectionReason?: string
  approvedAt?: string
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  createdAt: string
  fullName: string
  email: string
  mobileNumber: string
}

export interface SellerRegisterRequest {
  fullName: string
  email: string
  mobileNumber: string
  password: string
  confirmPassword: string
  shopName: string
  businessAddress: string
  businessCity: string
  businessState: string
  businessPincode: string
  businessType: BusinessType
  gstNumber?: string
  panNumber?: string
  businessRegistrationNumber?: string
  bankAccountHolderName: string
  bankAccountNumber: string
  bankIfscCode: string
  bankName: string
}

export interface SellerSummary {
  id: string
  shopName: string
  shopLogoUrl?: string
  shopRating: number
  totalReviews: number
  businessCity: string
  businessState: string
  status: SellerStatus
  totalProducts: number
  createdAt: string
  fullName: string
  email: string
}

export interface SellerDashboardStats {
  totalRevenue: number
  monthlyRevenue: number
  totalOrders: number
  pendingOrders: number
  totalProducts: number
  activeProducts: number
  totalCustomers: number
  avgOrderValue: number
  revenueGrowth: number
  orderGrowth: number
}

export interface SellerAnalytics {
  monthlySales: MonthlySales[]
  topProducts: TopProduct[]
  orderStatusBreakdown: OrderStatusBreakdown[]
  recentOrders: RecentOrder[]
}

export interface MonthlySales {
  month: string
  revenue: number
  orders: number
}

export interface TopProduct {
  productId: string
  productName: string
  imageUrl?: string
  totalSold: number
  totalRevenue: number
}

export interface OrderStatusBreakdown {
  status: string
  count: number
  percentage: number
}

export interface RecentOrder {
  orderId: string
  orderCode: string
  customerName: string
  amount: number
  status: string
  createdAt: string
}