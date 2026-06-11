import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Cart } from '@/types/cart.types'

interface CartState {
  cart: Cart | null
  isCartOpen: boolean
  itemCount: number

  setCart: (cart: Cart) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  toggleCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      isCartOpen: false,
      itemCount: 0,

      setCart: (cart) =>
        set({ cart, itemCount: cart.totalItems }),

      clearCart: () =>
        set({ cart: null, itemCount: 0 }),

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set({ isCartOpen: !get().isCartOpen }),
    }),
    {
      name: 'fashionhub-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ itemCount: s.itemCount }),
    },
  ),
)