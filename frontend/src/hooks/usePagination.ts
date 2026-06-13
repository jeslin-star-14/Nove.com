import { useState, useCallback } from 'react'

export interface PaginationState {
  page: number
  size: number
  totalPages: number
  totalElements: number
}

export function usePagination(initialSize = 12) {
  const [page, setPage] = useState(0)
  const [size] = useState(initialSize)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)

  const setMeta = useCallback((tp: number, te: number) => {
    setTotalPages(tp)
    setTotalElements(te)
  }, [])

  const goToPage = useCallback((p: number) => setPage(p), [])
  const nextPage = useCallback(() => setPage((p) => Math.min(p + 1, totalPages - 1)), [totalPages])
  const prevPage = useCallback(() => setPage((p) => Math.max(p - 1, 0)), [])
  const reset = useCallback(() => setPage(0), [])

  return {
    page,
    size,
    totalPages,
    totalElements,
    setMeta,
    goToPage,
    nextPage,
    prevPage,
    reset,
    isFirst: page === 0,
    isLast: page >= totalPages - 1,
  }
}