// ─── Universal API wrapper types ─────────────────────────────────────────────

export interface ApiResponse<T = void> {
  success: boolean
  message: string
  data: T
  timestamp: string
  path?: string
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ApiError {
  success: false
  message: string
  errorCode: string
  errors?: Record<string, string>
  timestamp: string
  path: string
  status: number
}

export interface PaginationParams {
  page?: number
  size?: number
  sort?: string
  direction?: 'ASC' | 'DESC'
}

export interface FilterParams extends PaginationParams {
  search?: string
  status?: string
  startDate?: string
  endDate?: string
}