import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { sellerService } from '@/services/sellerService'
import { subscriptionService } from '@/services/subscriptionService'

export function useSellerDashboardStats() {
  return useQuery({
    queryKey: ['seller', 'dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await sellerService.getDashboardStats()
      return data.data
    },
    staleTime: 2 * 60_000,
  })
}

export function useSellerAnalytics(period?: string) {
  return useQuery({
    queryKey: ['seller', 'analytics', period],
    queryFn: async () => {
      const { data } = await sellerService.getAnalytics(period)
      return data.data
    },
    staleTime: 5 * 60_000,
  })
}

export function useSellerProfile() {
  return useQuery({
    queryKey: ['seller', 'profile'],
    queryFn: async () => {
      const { data } = await sellerService.getProfile()
      return data.data
    },
  })
}

export function useUpdateSellerProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => sellerService.updateProfile(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['seller', 'profile'] })
      toast.success('Profile updated successfully.')
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Update failed.'),
  })
}

export function useMySubscription() {
  return useQuery({
    queryKey: ['seller', 'subscription', 'current'],
    queryFn: async () => {
      const { data } = await subscriptionService.getMySubscription()
      return data.data
    },
    staleTime: 5 * 60_000,
  })
}

export function useSubscriptionPlans() {
  return useQuery({
    queryKey: ['seller', 'subscription', 'plans'],
    queryFn: async () => {
      const { data } = await subscriptionService.getAvailablePlans()
      return data.data
    },
    staleTime: 10 * 60_000,
  })
}

export function useSubscriptionHistory() {
  return useQuery({
    queryKey: ['seller', 'subscription', 'history'],
    queryFn: async () => {
      const { data } = await subscriptionService.getSubscriptionHistory()
      return data.data
    },
  })
}