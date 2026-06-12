import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse } from '@/types/api.types'
import type { Product } from '@/types/product.types'
import type { SellerSummary } from '@/types/seller.types'

export interface SearchResults {
  products: PagedResponse<Product>
  sellers: SellerSummary[]
  categories: { id: string; name: string }[]
  totalResults: number
  query: string
}

export interface SearchSuggestion {
  type: 'product' | 'brand' | 'category' | 'seller'
  label: string
  value: string
  imageUrl?: string
}

export const searchService = {
  search: (query: string, page = 0, size = 12) =>
    apiClient.get<ApiResponse<SearchResults>>('/public/search', {
      params: { q: query, page, size },
    }),

  getSuggestions: (query: string, limit = 8) =>
    apiClient.get<ApiResponse<SearchSuggestion[]>>('/public/search/suggestions', {
      params: { q: query, limit },
    }),

  getPopularSearches: () =>
    apiClient.get<ApiResponse<string[]>>('/public/search/popular'),
}