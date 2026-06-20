import React from 'react'
import { ProductForm } from '@/components/seller/Products/ProductForm'

/**
 * Route wrapper for editing an existing product. ProductForm reads
 * the :id route param via useParams and pre-fills the form with the
 * existing product's data fetched through useProduct(id).
 */
export default function EditProductPage() {
  return <ProductForm />
}