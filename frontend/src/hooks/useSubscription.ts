import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { subscriptionService } from '@/services/subscriptionService'
import type { SubscriptionPlanRequest } from '@/types/subscription.types'

export function useAdminSubscriptionPlans() {
  return useQuery({
    queryKey: ['admin', 'subscription-plans'],
    queryFn: async () => {
      const { data } = await subscriptionService.getAllPlans()
      return data.data
    },
  })
}

export function useCreateSubscriptionPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: SubscriptionPlanRequest) => subscriptionService.createPlan(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'subscription-plans'] })
      toast.success('Subscription plan created.')
    },
    onError: () => toast.error('Failed to create plan.'),
  })
}

export function useUpdateSubscriptionPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SubscriptionPlanRequest> }) =>
      subscriptionService.updatePlan(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'subscription-plans'] })
      toast.success('Plan updated successfully.')
    },
    onError: () => toast.error('Failed to update plan.'),
  })
}

export function useDeleteSubscriptionPlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => subscriptionService.deletePlan(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'subscription-plans'] })
      toast.success('Plan deleted.')
    },
    onError: () => toast.error('Failed to delete plan.'),
  })
}

export function useWaiveSubscription() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ sellerId, reason }: { sellerId: string; reason: string }) =>
      subscriptionService.waiveSubscription(sellerId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'subscriptions'] })
      toast.success('Subscription waived successfully.')
    },
    onError: () => toast.error('Failed to waive subscription.'),
  })
}

export function useExpiringSubscriptions(days = 7) {
  return useQuery({
    queryKey: ['admin', 'subscriptions', 'expiring', days],
    queryFn: async () => {
      const { data } = await subscriptionService.getExpiringSubscriptions(days)
      return data.data
    },
    staleTime: 5 * 60_000,
  })
}