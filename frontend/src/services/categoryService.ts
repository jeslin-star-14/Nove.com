import apiClient from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'
import type { Category, SubCategory } from '@/types/product.types'

export const categoryService = {
  getAllCategories: () =>
    apiClient.get<ApiResponse<Category[]>>('/categories'),

  getCategoryById: (id: string) =>
    apiClient.get<ApiResponse<Category>>(`/categories/${id}`),

  getSubCategories: (categoryId: string) =>
    apiClient.get<ApiResponse<SubCategory[]>>(`/categories/${categoryId}/subcategories`),
}