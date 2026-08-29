import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { productService } from '@/services/productService'
import type { ProductFilterParams, CreateProductRequest } from '@/types/product.types'

export const PRODUCT_KEYS = {
  all: ['products'] as const,
  lists: () => [...PRODUCT_KEYS.all, 'list'] as const,
  list: (filters: ProductFilterParams) => [...PRODUCT_KEYS.lists(), filters] as const,
  details: () => [...PRODUCT_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PRODUCT_KEYS.details(), id] as const,
  seller: () => [...PRODUCT_KEYS.all, 'seller'] as const,
  sellerList: (filters?: ProductFilterParams) => [...PRODUCT_KEYS.seller(), filters] as const,
}

export function useProducts(filters?: ProductFilterParams) {
  return useQuery({
    queryKey: PRODUCT_KEYS.list(filters ?? {}),
    queryFn: async () => {
      const { data } = await productService.getProducts(filters)
      return data.data
    },
    staleTime: 60_000,
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: PRODUCT_KEYS.detail(id),
    queryFn: async () => {
      const { data } = await productService.getProductById(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function useFeaturedProducts(limit = 12) {
  return useQuery({
    queryKey: [...PRODUCT_KEYS.all, 'featured', limit],
    queryFn: async () => {
      const { data } = await productService.getFeaturedProducts(limit)
      // Backend returns PagedResponse with content array
      return data.data.content || []
    },
    staleTime: 5 * 60_000,
  })
}

export function useSellerProducts(filters?: ProductFilterParams) {
  return useQuery({
    queryKey: PRODUCT_KEYS.sellerList(filters),
    queryFn: async () => {
      const { data } = await productService.getSellerProducts(filters)
      return data.data
    },
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productService.createProduct(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.seller() })
      toast.success('Product created successfully!')
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Failed to create product.'),
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateProductRequest> }) =>
      productService.updateProduct(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.detail(id) })
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.seller() })
      toast.success('Product updated successfully!')
    },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Update failed.'),
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => productService.deleteProduct(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.seller() })
      toast.success('Product deleted.')
    },
    onError: () => toast.error('Failed to delete product.'),
  })
}

export function useToggleProductStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      productService.toggleProductStatus(id, active),
    onSuccess: (_, { active }) => {
      qc.invalidateQueries({ queryKey: PRODUCT_KEYS.seller() })
      toast.success(`Product ${active ? 'enabled' : 'disabled'}.`)
    },
    onError: () => toast.error('Failed to update product status.'),
  })
}