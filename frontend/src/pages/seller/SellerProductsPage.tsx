import React from 'react'
import { ProductList } from '@/components/seller/Products/ProductList'

/**
 * Route wrapper for the seller's product catalog: search, filter by
 * status, enable/disable, and delete actions per product row.
 */
export default function SellerProductsPage() {
  return <ProductList />
}