import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { paymentService } from '@/services/paymentService'
import { initiateRazorpayPayment, type RazorpayPaymentResponse } from '@/lib/razorpay'
import { useAuthStore } from '@/store/authStore'

interface UseRazorpayOptions {
  orderId: string
  orderCode: string
  onSuccess?: (paymentId: string) => void
  onFailure?: () => void
}

export function useRazorpay() {
  const [processing, setProcessing] = useState(false)
  const user = useAuthStore((s) => s.user)

  const pay = useCallback(
    async ({ orderId, orderCode, onSuccess, onFailure }: UseRazorpayOptions) => {
      setProcessing(true)
      try {
        // 1. Create Razorpay order on backend
        const { data: createRes } = await paymentService.createRazorpayOrder({ orderId })
        const { razorpayOrderId, amount, currency } = createRes.data

        // 2. Open Razorpay checkout modal
        await initiateRazorpayPayment({
          orderId: razorpayOrderId,
          amount,
          currency,
          orderCode,
          customerName: user?.fullName ?? '',
          customerEmail: user?.email ?? '',
          customerPhone: '',
          onSuccess: async (response: RazorpayPaymentResponse) => {
            try {
              // 3. Verify payment signature on backend
              await paymentService.verifyPayment({ ...response, orderId })
              toast.success('Payment successful! Order confirmed.')
              onSuccess?.(response.razorpay_payment_id)
            } catch {
              toast.error('Payment verification failed. Contact support.')
              onFailure?.()
            } finally {
              setProcessing(false)
            }
          },
          onDismiss: () => {
            toast.error('Payment cancelled.')
            onFailure?.()
            setProcessing(false)
          },
        })
      } catch (err: any) {
        toast.error(err?.message ?? 'Could not initiate payment.')
        onFailure?.()
        setProcessing(false)
      }
    },
    [user],
  )

  return { pay, processing }
}