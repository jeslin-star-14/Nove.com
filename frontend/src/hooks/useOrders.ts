import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { orderService } from '@/services/orderService'
import type { FilterParams } from '@/types/api.types'
import type { CreateOrderRequest } from '@/types/order.types'

export const ORDER_KEYS = {
  all: ['orders'] as const,
  myList: (p?: FilterParams) => ['orders', 'my', p] as const,
  myDetail: (id: string) => ['orders', 'my', id] as const,
  sellerList: (p?: FilterParams) => ['orders', 'seller', p] as const,
  sellerDetail: (id: string) => ['orders', 'seller', id] as const,
  adminList: (p?: FilterParams) => ['orders', 'admin', p] as const,
  adminDetail: (id: string) => ['orders', 'admin', id] as const,
}

// ─── Customer hooks ──────────────────────────────────────────────────────────
export function useMyOrders(params?: FilterParams) {
  return useQuery({
    queryKey: ORDER_KEYS.myList(params),
    queryFn: async () => {
      const { data } = await orderService.getMyOrders(params)
      return data.data
    },
  })
}

export function useMyOrder(id: string) {
  return useQuery({
    queryKey: ORDER_KEYS.myDetail(id),
    queryFn: async () => {
      const { data } = await orderService.getOrderById(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function usePlaceOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateOrderRequest) => orderService.placeOrder(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ORDER_KEYS.all })
      qc.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Failed to place order.'),
  })
}

export function useCancelOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      orderService.cancelOrder(id, reason),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ORDER_KEYS.myDetail(id) })
      qc.invalidateQueries({ queryKey: ORDER_KEYS.myList() })
      toast.success('Order cancelled successfully.')
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Cancellation failed.'),
  })
}

// ─── Seller hooks ────────────────────────────────────────────────────────────
export function useSellerOrders(params?: FilterParams) {
  return useQuery({
    queryKey: ORDER_KEYS.sellerList(params),
    queryFn: async () => {
      const { data } = await orderService.getSellerOrders(params)
      return data.data
    },
  })
}

export function useSellerOrder(id: string) {
  return useQuery({
    queryKey: ORDER_KEYS.sellerDetail(id),
    queryFn: async () => {
      const { data } = await orderService.getSellerOrderById(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()

  const invalidateOrders = (id: string) => {
    qc.invalidateQueries({ queryKey: ORDER_KEYS.sellerDetail(id) })
    qc.invalidateQueries({ queryKey: ORDER_KEYS.sellerList() })
  }

  const acceptMutation = useMutation({
    mutationFn: (id: string) => orderService.acceptOrder(id),
    onSuccess: (_, id) => { invalidateOrders(id); toast.success('Order accepted.') },
    onError: () => toast.error('Failed to accept order.'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      orderService.rejectOrder(id, reason),
    onSuccess: (_, { id }) => { invalidateOrders(id); toast.success('Order rejected.') },
    onError: () => toast.error('Failed to reject order.'),
  })

  const packMutation = useMutation({
    mutationFn: (id: string) => orderService.markPacked(id),
    onSuccess: (_, id) => { invalidateOrders(id); toast.success('Order marked as packed.') },
    onError: () => toast.error('Failed to update status.'),
  })

  const shipMutation = useMutation({
    mutationFn: ({ id, trackingNumber }: { id: string; trackingNumber?: string }) =>
      orderService.markShipped(id, trackingNumber),
    onSuccess: (_, { id }) => { invalidateOrders(id); toast.success('Order marked as shipped.') },
    onError: () => toast.error('Failed to update status.'),
  })

  const deliverMutation = useMutation({
    mutationFn: (id: string) => orderService.markDelivered(id),
    onSuccess: (_, id) => { invalidateOrders(id); toast.success('Order marked as delivered.') },
    onError: () => toast.error('Failed to update status.'),
  })

  return { acceptMutation, rejectMutation, packMutation, shipMutation, deliverMutation }
}

// ─── Admin hooks ─────────────────────────────────────────────────────────────
export function useAdminOrders(params?: FilterParams) {
  return useQuery({
    queryKey: ORDER_KEYS.adminList(params),
    queryFn: async () => {
      const { data } = await orderService.getAllOrders(params)
      return data.data
    },
  })
}