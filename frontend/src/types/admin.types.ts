export interface AdminDashboardStats {
  totalRevenue: number
  totalSellers: number
  totalCustomers: number
  totalProducts: number
  totalOrders: number
  pendingSellerApprovals: number
  activeSellers: number
  blockedSellers: number
  monthlyRevenue: number
  dailyRevenue: number
  revenueGrowth: number
  orderGrowth: number
  newCustomersThisMonth: number
}

export interface PlatformAnalytics {
  monthlySales: { month: string; revenue: number; orders: number }[]
  categoryBreakdown: { category: string; revenue: number; percentage: number }[]
  topSellers: {
    sellerId: string
    shopName: string
    revenue: number
    orders: number
  }[]
  recentActivity: ActivityLog[]
}

export interface ActivityLog {
  id: string
  action: string
  entityType: string
  entityId: string
  performedBy: string
  description: string
  createdAt: string
}

export interface Banner {
  id: string
  title: string
  subtitle?: string
  imageUrl: string
  linkUrl?: string
  position: 'HERO' | 'SECONDARY' | 'PROMOTIONAL' | 'CATEGORY'
  isActive: boolean
  displayOrder: number
  startDate?: string
  endDate?: string
  createdAt: string
}

export interface BannerRequest {
  title: string
  subtitle?: string
  imageUrl: string
  linkUrl?: string
  position: Banner['position']
  isActive: boolean
  displayOrder: number
  startDate?: string
  endDate?: string
}

export interface PlatformSettings {
  id: string
  siteName: string
  siteTagline: string
  supportEmail: string
  supportPhone: string
  platformCommissionPercent: number
  codAvailable: boolean
  maxCartItems: number
  minOrderAmount: number
  maxOrderAmount: number
  defaultDeliveryCharge: number
  freeDeliveryThreshold: number
  gstPercent: number
  maintenanceMode: boolean
  updatedAt: string
}

export interface ReportRequest {
  reportType: 'SELLER_REVENUE' | 'PLATFORM_REVENUE' | 'PRODUCT_SALES' | 'CUSTOMER_GROWTH' | 'SUBSCRIPTION'
  startDate: string
  endDate: string
  format: 'PDF' | 'CSV' | 'EXCEL'
  sellerId?: string
}