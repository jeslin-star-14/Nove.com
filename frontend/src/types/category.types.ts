// ─── Category ─────────────────────────────────────────────────────────────────
export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  isActive: boolean
  displayOrder: number
  productCount?: number
  subCategories: SubCategory[]
  createdAt: string
  updatedAt: string
}

// ─── SubCategory ──────────────────────────────────────────────────────────────
export interface SubCategory {
  id: string
  name: string
  slug: string
  description?: string
  categoryId: string
  categoryName: string
  isActive: boolean
  displayOrder: number
  productCount?: number
  createdAt: string
}

// ─── Request DTOs ─────────────────────────────────────────────────────────────
export interface CategoryRequest {
  name: string
  description?: string
  imageUrl?: string
  isActive: boolean
  displayOrder?: number
}

export interface SubCategoryRequest {
  name: string
  description?: string
  categoryId: string
  isActive: boolean
  displayOrder?: number
}

// ─── Flat option (for dropdowns) ──────────────────────────────────────────────
export interface CategoryOption {
  id: string
  name: string
  slug: string
  subCategories: { id: string; name: string; slug: string }[]
}