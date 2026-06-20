import React from 'react'
import { ProductForm } from '@/components/seller/Products/ProductForm'

/**
 * Route wrapper for creating a new product. ProductForm detects the
 * absence of an :id route param and runs in "create" mode.
 */
export default function AddProductPage() {
  return <ProductForm />
}