import React from 'react'
import { SellerApproval } from '@/components/admin/Sellers/SellerApproval'

/**
 * Route wrapper for the dedicated seller approval queue — surfaces only
 * sellers with status PENDING_APPROVAL with quick approve/reject actions.
 */
export default function AdminApprovalsPage() {
  return <SellerApproval />
}