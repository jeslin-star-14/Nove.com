import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { cartService } from '@/services/cartService'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import type { AddToCartRequest, UpdateCartItemRequest } from '@/types/cart.types'

const CART_KEY = ['cart']

export function useCart() {
  const { isAuthenticated } = useAuthStore()
  const { setCart, clearCart, openCart } = useCartStore()
  const qc = useQueryClient()

  const cartQuery = useQuery({
    queryKey: CART_KEY,
    queryFn: async () => {
      const { data } = await cartService.getCart()
      setCart(data.data)
      return data.data
    },
    enabled: isAuthenticated,
    staleTime: 30_000,
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: CART_KEY })

  const addItemMutation = useMutation({
    mutationFn: (data: AddToCartRequest) => cartService.addItem(data),
    onSuccess: ({ data }) => {
      setCart(data.data)
      invalidate()
      openCart()
      toast.success('Added to cart!')
    },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Could not add to cart.'),
  })

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, data }: { itemId: string; data: UpdateCartItemRequest }) =>
      cartService.updateItem(itemId, data),
    onSuccess: ({ data }) => { setCart(data.data); invalidate() },
    onError: () => toast.error('Could not update quantity.'),
  })

  const removeItemMutation = useMutation({
    mutationFn: (itemId: string) => cartService.removeItem(itemId),
    onSuccess: ({ data }) => { setCart(data.data); invalidate() },
    onError: () => toast.error('Could not remove item.'),
  })

  const clearCartMutation = useMutation({
    mutationFn: () => cartService.clearCart(),
    onSuccess: () => { clearCart(); invalidate() },
  })

  const applyCouponMutation = useMutation({
    mutationFn: (code: string) => cartService.applyCoupon({ couponCode: code }),
    onSuccess: ({ data }) => { setCart(data.data); invalidate(); toast.success('Coupon applied!') },
    onError: (err: any) =>
      toast.error(err?.response?.data?.message ?? 'Invalid coupon.'),
  })

  const removeCouponMutation = useMutation({
    mutationFn: () => cartService.removeCoupon(),
    onSuccess: ({ data }) => { setCart(data.data); invalidate() },
  })

  return {
    cart: cartQuery.data,
    isLoading: cartQuery.isLoading,
    addItem: addItemMutation.mutate,
    isAddingItem: addItemMutation.isPending,
    updateItem: updateItemMutation.mutate,
    removeItem: removeItemMutation.mutate,
    clearCart: clearCartMutation.mutate,
    applyCoupon: applyCouponMutation.mutate,
    isApplyingCoupon: applyCouponMutation.isPending,
    removeCoupon: removeCouponMutation.mutate,
  }
}