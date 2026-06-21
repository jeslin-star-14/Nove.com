import React from 'react'
import { WishlistPage as WishlistPageComponent } from '@/components/customer/Wishlist/WishlistPage'

/**
 * Route wrapper for the customer's saved-items wishlist, with
 * one-click "move to cart" and remove actions per item.
 */
export default function WishlistPage() {
  return <WishlistPageComponent />
}