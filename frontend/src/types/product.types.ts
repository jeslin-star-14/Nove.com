export type ProductStatus = 'ACTIVE' | 'INACTIVE' | 'DELETED' | 'BLOCKED' | 'OUT_OF_STOCK'

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  isActive: boolean
  displayOrder: number
  subCategories: SubCategory[]
}

export interface SubCategory {
  id: string
  name: string
  slug: string
  categoryId: string
  categoryName: string
  isActive: boolean
}

export interface ProductImage {
  id: string
  imageUrl: string
  displayOrder: number
  isPrimary: boolean
  altText?: string
}

export interface ProductVariant {
  id: string
  size: string
  color: string
  colorHex?: string
  stock: number
  additionalPrice: number
  sku: string
}

export interface Product {
  id: string
  title: string
  description: string
  brand: string
  sku: string
  price: number
  discountedPrice?: number
  discountPercent?: number
  stock: number
  status: ProductStatus
  categoryId: string
  categoryName: string
  subCategoryId?: string
  subCategoryName?: string
  images: ProductImage[]
  variants: ProductVariant[]
  specifications: Record<string, string>
  deliveryCharge: number
  estimatedDeliveryDays: number
  averageRating: number
  totalReviews: number
  totalSold: number
  sellerId: string
  sellerShopName: string
  sellerShopLogo?: string
  sellerCity: string
  sellerState: string
  createdAt: string
  updatedAt: string
}

export interface CreateProductRequest {
  title: string
  description: string
  brand: string
  sku: string
  price: number
  discountedPrice?: number
  stock: number
  categoryId: string
  subCategoryId?: string
  specifications?: Record<string, string>
  deliveryCharge?: number
  estimatedDeliveryDays?: number
  variants?: Omit<ProductVariant, 'id'>[]
}

export interface ProductFilterParams {
  search?: string
  categoryId?: string
  subCategoryId?: string
  brand?: string
  minPrice?: number
  maxPrice?: number
  size?: string
  color?: string
  sellerId?: string
  status?: ProductStatus
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating' | 'popular'
  page?: number
  size_per_page?: number
}

export interface ProductReview {
  id: string
  userId: string
  userName: string
  userAvatar?: string
  rating: number
  title?: string
  comment: string
  verifiedPurchase: boolean
  images?: string[]
  helpfulCount: number
  createdAt: string
}