/**
 * api.ts — Central API barrel file
 *
 * Re-exports every domain service so consumers can import from a single
 * location:  import { authService, productService } from '@/services/api'
 *
 * Also exposes low-level typed request helpers for one-off calls that don't
 * belong to a dedicated service.
 */

import apiClient from '@/lib/axios'
import type { ApiResponse, PagedResponse, PaginationParams } from '@/types/api.types'

// ─── Re-export all domain services ───────────────────────────────────────────
export { authService }        from './authService'
export { productService }     from './productService'
export { orderService }       from './orderService'
export { cartService }        from './cartService'
export { sellerService }      from './sellerService'
export { adminService }       from './adminService'
export { paymentService }     from './paymentService'
export { reviewService }      from './reviewService'
export { notificationService } from './notificationService'
export { categoryService }    from './categoryService'
export { fileService }        from './fileService'
export { searchService }      from './searchService'
export { subscriptionService } from './subscriptionService'
export { userService }        from './userService'

// ─── Generic typed GET helper ─────────────────────────────────────────────────
export async function apiFetch<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await apiClient.get<ApiResponse<T>>(url, { params })
  return data.data
}

// ─── Generic typed paginated GET helper ───────────────────────────────────────
export async function apiFetchPaged<T>(
  url: string,
  params?: PaginationParams & Record<string, unknown>,
): Promise<PagedResponse<T>> {
  const { data } = await apiClient.get<ApiResponse<PagedResponse<T>>>(url, { params })
  return data.data
}

// ─── Generic typed POST helper ────────────────────────────────────────────────
export async function apiPost<T, B = unknown>(url: string, body: B): Promise<T> {
  const { data } = await apiClient.post<ApiResponse<T>>(url, body)
  return data.data
}

// ─── Generic typed PUT helper ─────────────────────────────────────────────────
export async function apiPut<T, B = unknown>(url: string, body: B): Promise<T> {
  const { data } = await apiClient.put<ApiResponse<T>>(url, body)
  return data.data
}

// ─── Generic typed DELETE helper ─────────────────────────────────────────────
export async function apiDelete(url: string): Promise<void> {
  await apiClient.delete(url)
}

// ─── Export the raw client for edge cases ────────────────────────────────────
export { default as apiClient } from '@/lib/axios'