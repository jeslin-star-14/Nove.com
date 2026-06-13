import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { adminService } from '@/services/adminService'
import { sellerService } from '@/services/sellerService'
import { subscriptionService } from '@/services/subscriptionService'
import type { FilterParams } from '@/types/api.types'

export function useAdminDashboardStats() {
  return useQuery({
    queryKey: ['admin', 'dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await adminService.getDashboardStats()
      return data.data
    },
    staleTime: 2 * 60_000,
  })
}

export function useAdminAnalytics(period?: string) {
  return useQuery({
    queryKey: ['admin', 'analytics', period],
    queryFn: async () => {
      const { data } = await adminService.getPlatformAnalytics(period)
      return data.data
    },
    staleTime: 5 * 60_000,
  })
}

export function useAllSellers(params?: FilterParams) {
  return useQuery({
    queryKey: ['admin', 'sellers', params],
    queryFn: async () => {
      const { data } = await sellerService.getAllSellers(params)
      return data.data
    },
  })
}

export function useSellerDetail(id: string) {
  return useQuery({
    queryKey: ['admin', 'sellers', id],
    queryFn: async () => {
      const { data } = await sellerService.getSellerById(id)
      return data.data
    },
    enabled: !!id,
  })
}

export function useSellerActions() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'sellers'] })

  const approveMutation = useMutation({
    mutationFn: (id: string) => sellerService.approveSeller(id),
    onSuccess: () => { invalidate(); toast.success('Seller approved successfully.') },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Approval failed.'),
  })

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      sellerService.rejectSeller(id, reason),
    onSuccess: () => { invalidate(); toast.success('Seller rejected.') },
    onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Rejection failed.'),
  })

  const blockMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      sellerService.blockSeller(id, reason),
    onSuccess: () => { invalidate(); toast.success('Seller blocked.') },
    onError: () => toast.error('Block action failed.'),
  })

  const suspendMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      sellerService.suspendSeller(id, reason),
    onSuccess: () => { invalidate(); toast.success('Seller suspended.') },
    onError: () => toast.error('Suspend action failed.'),
  })

  const reactivateMutation = useMutation({
    mutationFn: (id: string) => sellerService.reactivateSeller(id),
    onSuccess: () => { invalidate(); toast.success('Seller reactivated.') },
    onError: () => toast.error('Reactivation failed.'),
  })

  return { approveMutation, rejectMutation, blockMutation, suspendMutation, reactivateMutation }
}

export function useAllCustomers(params?: FilterParams) {
  return useQuery({
    queryKey: ['admin', 'customers', params],
    queryFn: async () => {
      const { data } = await adminService.getAllCustomers(params)
      return data.data
    },
  })
}

export function useAdminSubscriptions(params?: FilterParams) {
  return useQuery({
    queryKey: ['admin', 'subscriptions', params],
    queryFn: async () => {
      const { data } = await subscriptionService.getAllSellerSubscriptions(params)
      return data.data
    },
  })
}

export function useSubscriptionPlansAdmin() {
  return useQuery({
    queryKey: ['admin', 'subscription-plans'],
    queryFn: async () => {
      const { data } = await subscriptionService.getAllPlans()
      return data.data
    },
  })
}

export function useBanners() {
  return useQuery({
    queryKey: ['admin', 'banners'],
    queryFn: async () => {
      const { data } = await adminService.getBanners()
      return data.data
    },
  })
}

export function usePlatformSettings() {
  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async () => {
      const { data } = await adminService.getSettings()
      return data.data
    },
  })
}

export function useActivityLogs(params?: FilterParams) {
  return useQuery({
    queryKey: ['admin', 'activity-logs', params],
    queryFn: async () => {
      const { data } = await adminService.getActivityLogs(params)
      return data.data
    },
  })
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: async () => {
      const { data } = await adminService.getCategories()
      return data.data
    },
  })
}