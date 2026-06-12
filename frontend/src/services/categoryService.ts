import apiClient from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type { Category, SubCategory } from '@/types/product.types'

export const categoryService = {
  getAllCategories: () =>
    apiClient.get<ApiResponse<Category[]>>('/public/categories'),

  getCategoryById: (id: string) =>
    apiClient.get<ApiResponse<Category>>(`/public/categories/${id}`),

  getSubCategories: (categoryId: string) =>
    apiClient.get<ApiResponse<SubCategory[]>>(`/public/categories/${categoryId}/subcategories`),
}