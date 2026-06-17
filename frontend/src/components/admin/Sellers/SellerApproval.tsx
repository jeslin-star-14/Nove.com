import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MdCheckCircle, MdCancel, MdVisibility, MdBusiness,
  MdPerson, MdEmail, MdPhone, MdCalendarToday, MdHourglassEmpty,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionLoader } from '@/components/ui/Spinner'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAllSellers, useSellerActions } from '@/hooks/useAdminDashboard'
import { formatDate, formatRelativeTime } from '@/lib/formatters'
import { BUSINESS_TYPE_LABELS } from '@/lib/constants'
import type { SellerSummary } from '@/types/seller.types'

export function SellerApproval() {
  const navigate                       = useNavigate()
  const { data, isLoading }            = useAllSellers({ status: 'PENDING_APPROVAL', size: 50 })
  const { approveMutation, rejectMutation } = useSellerActions()

  const [selected, setSelected]         = useState<SellerSummary | null>(null)
  const [rejecting, setRejecting]       = useState<SellerSummary | null>(null)
  const [approving, setApproving]       = useState<SellerSummary | null>(null)
  const [reason, setReason]             = useState('')

  const pending = data?.content ?? []

  if (isLoading) return <SectionLoader message="Loading pending applications…" />

  const handleApprove = () => {
    if (!approving) return
    approveMutation.mutate(approving.id, { onSuccess: () => setApproving(null) })
  }

  const handleReject = () => {
    if (!rejecting || !reason.trim()) return
    rejectMutation.mutate({ id: rejecting.id, reason }, {
      onSuccess: () => { setRejecting(null); setReason('') },
    })
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Seller Approvals</h1>
          <p className="text-sm text-secondary-500 mt-0.5">
            {pending.length} application{pending.length !== 1 ? 's' : ''} awaiting review
          </p>
        </div>
        {pending.length > 0 && (
          <Badge variant="warning" dot>
            {pending.length} Pending
          </Badge>
        )}
      </div>

      {/* Empty */}
      {pending.length === 0 && (
        <EmptyState
          icon={<MdHourglassEmpty size={36} className="text-secondary-300" />}
          title="No pending applications"
          description="All seller applications have been reviewed. Check back later."
        />
      )}

      {/* Application cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {pending.map((seller) => (
          <div
            key={seller.id}
            className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow"
          >
            {/* Card header */}
            <div className="flex items-start justify-between p-5 border-b border-secondary-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 text-lg font-bold shrink-0">
                  {seller.shopName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-base font-semibold text-secondary-900">{seller.shopName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge variant="warning" size="sm">Pending Review</Badge>
                    <span className="text-xs text-secondary-400">
                      {formatRelativeTime(seller.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Info grid */}
            <div className="p-5 grid grid-cols-2 gap-3">
              <InfoRow icon={MdPerson}   label="Applicant" value={seller.fullName} />
              <InfoRow icon={MdEmail}    label="Email"     value={seller.email} />
              <InfoRow icon={MdBusiness} label="Location"  value={[seller.businessCity, seller.businessState].filter(Boolean).join(', ') || '—'} />
              <InfoRow icon={MdCalendarToday} label="Applied" value={formatDate(seller.createdAt)} />
            </div>

            {/* Actions */}
            <div className="px-5 pb-5 flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                icon={<MdVisibility size={16} />}
                onClick={() => navigate(`/admin/sellers/${seller.id}`)}
                className="flex-1"
              >
                View Details
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon={<MdCancel size={16} />}
                onClick={() => { setRejecting(seller); setReason('') }}
              >
                Reject
              </Button>
              <Button
                size="sm"
                variant="success"
                icon={<MdCheckCircle size={16} />}
                onClick={() => setApproving(seller)}
              >
                Approve
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Approve confirm */}
      <ConfirmDialog
        isOpen={!!approving}
        onClose={() => setApproving(null)}
        onConfirm={handleApprove}
        title="Approve Seller"
        description={`Approve ${approving?.shopName}? They will receive an email notification and gain immediate access to the seller portal.`}
        variant="success"
        confirmLabel="Approve Seller"
        loading={approveMutation.isPending}
      />

      {/* Reject modal */}
      <Modal
        isOpen={!!rejecting}
        onClose={() => { setRejecting(null); setReason('') }}
        title="Reject Application"
        description={`Reject ${rejecting?.shopName}'s seller application`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => { setRejecting(null); setReason('') }}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
              disabled={!reason.trim()}
              loading={rejectMutation.isPending}
            >
              Reject Application
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-100 rounded-xl p-3">
            <p className="text-sm text-red-700">
              This seller will be notified by email with the rejection reason you provide. This action can be reversed by approving the seller later.
            </p>
          </div>
          <Input
            label="Rejection Reason"
            required
            placeholder="e.g., Incomplete documentation — GST certificate missing…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            hint="This message will be sent directly to the applicant."
          />
        </div>
      </Modal>
    </div>
  )
}

// ─── Helper ───────────────────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon size={15} className="text-secondary-400 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-2xs text-secondary-400 uppercase tracking-wide font-medium">{label}</p>
        <p className="text-sm text-secondary-800 truncate">{value}</p>
      </div>
    </div>
  )
}