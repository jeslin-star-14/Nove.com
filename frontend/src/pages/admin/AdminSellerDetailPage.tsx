import React from 'react'
import { SellerDetail } from '@/components/admin/Sellers/SellerDetail'

/**
 * Route wrapper for a single seller's full profile, documents, bank
 * details, and approve/reject/block actions. Seller ID is read from
 * the :id route param inside the SellerDetail component via useParams.
 */
export default function AdminSellerDetailPage() {
  return <SellerDetail />
}