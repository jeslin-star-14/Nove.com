import React from 'react'
import { Outlet } from 'react-router-dom'
import { PublicNavbar } from './PublicNavbar'
import { Footer } from './Footer'
import { CartDrawer } from '@/components/customer/Cart/CartDrawer'
import { useCartStore } from '@/store/cartStore'

export function PublicLayout() {
  const { isCartOpen, closeCart } = useCartStore()

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer isOpen={isCartOpen} onClose={closeCart} />
    </div>
  )
}