import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  MdArrowBack, MdStore, MdPerson, MdBusiness, MdAccountBalance,
  MdDescription, MdCheckCircle, MdBlock, MdRefresh,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { SellerStatusBadge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Input } from '@/components/ui/Input'
import { SectionLoader } from '@/components/ui/Spinner'
import { useSellerDetail, useSellerActions } from '@/hooks/useAdminDashboard'
import { formatDate, formatCurrency } from '@/lib/formatters'
import { BUSINESS_TYPE_LABELS } from '@/lib/constants'

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-secondary-100 bg-secondary-50">
        <Icon size={18} className="text-primary-600" />
        <h3 className="text-sm font-semibold text-secondary-900">{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs font-medium text-secondary-500 uppercase tracking-wider">{label}</p>
      <p className="mt-1 text-sm text-secondary-900">{value || '—'}</p>
    </div>
  )
}

export function SellerDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: seller, isLoading } = useSellerDetail(id!)
  const { approveMutation, rejectMutation, blockMutation, reactivateMutation } = useSellerActions()
  const [modal, setModal]   = useState<'approve' | 'reject' | 'block' | 'reactivate' | null>(null)
  const [reason, setReason] = useState('')

  if (isLoading) return <SectionLoader message="Loading seller details…" />
  if (!seller) return <div className="text-center py-16 text-secondary-500">Seller not found.</div>

  const handleAction = () => {
    if (!modal) return
    const opts = { onSuccess: () => { setModal(null); setReason('') } }
    if (modal === 'approve')    approveMutation.mutate(seller.id, opts)
    if (modal === 'reject')     rejectMutation.mutate({ id: seller.id, reason }, opts)
    if (modal === 'block')      blockMutation.mutate({ id: seller.id, reason }, opts)
    if (modal === 'reactivate') reactivateMutation.mutate(seller.id, opts)
  }

  const isPending = approveMutation.isPending || rejectMutation.isPending || blockMutation.isPending || reactivateMutation.isPending

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={<MdArrowBack size={16} />} onClick={() => navigate(-1)}>Back</Button>
          <div>
            <h1 className="text-xl font-bold text-secondary-900">{seller.shopName}</h1>
            <div className="flex items-center gap-2 mt-1">
              <SellerStatusBadge status={seller.status} />
              <span className="text-xs text-secondary-500">Joined {formatDate(seller.createdAt)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {seller.status === 'PENDING_APPROVAL' && (
            <>
              <Button variant="danger"  size="sm" onClick={() => setModal('reject')}>Reject</Button>
              <Button variant="success" size="sm" icon={<MdCheckCircle size={16} />} onClick={() => setModal('approve')}>Approve</Button>
            </>
          )}
          {seller.status === 'ACTIVE' && (
            <Button variant="danger" size="sm" icon={<MdBlock size={16} />} onClick={() => setModal('block')}>Block Seller</Button>
          )}
          {(seller.status === 'BLOCKED' || seller.status === 'SUSPENDED') && (
            <Button variant="primary" size="sm" icon={<MdRefresh size={16} />} onClick={() => setModal('reactivate')}>Reactivate</Button>
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(seller.totalRevenue ?? 0) },
          { label: 'Total Orders',  value: String(seller.totalOrders ?? 0) },
          { label: 'Total Products', value: String(seller.totalProducts ?? 0) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 text-center">
            <p className="text-xl font-bold text-secondary-900">{value}</p>
            <p className="text-xs text-secondary-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Personal info */}
        <Section icon={MdPerson} title="Personal Information">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name"   value={seller.fullName} />
            <Field label="Email"       value={seller.email} />
            <Field label="Mobile"      value={seller.mobileNumber} />
            <Field label="Member Since" value={formatDate(seller.createdAt)} />
          </div>
        </Section>

        {/* Shop info */}
        <Section icon={MdStore} title="Shop Information">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Shop Name"    value={seller.shopName} />
            <Field label="Rating"       value={`${seller.shopRating ?? 0} ★ (${seller.totalReviews ?? 0} reviews)`} />
            <div className="col-span-2">
              <Field label="Description" value={seller.shopDescription} />
            </div>
          </div>
        </Section>

        {/* Business info */}
        <Section icon={MdBusiness} title="Business Information">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Business Type" value={BUSINESS_TYPE_LABELS[seller.businessType] ?? seller.businessType} />
            <Field label="GST Number"    value={seller.gstNumber} />
            <Field label="PAN Number"    value={seller.panNumber} />
            <Field label="Reg. Number"   value={seller.businessRegistrationNumber} />
            <div className="col-span-2">
              <Field label="Business Address" value={[seller.businessAddress, seller.businessCity, seller.businessState, seller.businessPincode].filter(Boolean).join(', ')} />
            </div>
          </div>
        </Section>

        {/* Bank info */}
        <Section icon={MdAccountBalance} title="Bank Details">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Account Holder" value={seller.bankAccountHolderName} />
            <Field label="Bank Name"      value={seller.bankName} />
            <Field label="Account Number" value={seller.bankAccountNumber ? `****${seller.bankAccountNumber.slice(-4)}` : undefined} />
            <Field label="IFSC Code"      value={seller.bankIfscCode} />
          </div>
        </Section>

        {/* Documents */}
        <Section icon={MdDescription} title="Uploaded Documents">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Identity Proof',       url: seller.identityProofUrl },
              { label: 'GST Certificate',      url: seller.gstCertificateUrl },
              { label: 'Shop Registration',    url: seller.shopRegistrationUrl },
              { label: 'Business Proof',       url: seller.businessProofUrl },
              { label: 'Bank Proof',           url: seller.bankProofUrl },
            ].map(({ label, url }) => (
              <div key={label} className="flex items-center justify-between p-2.5 bg-secondary-50 rounded-xl border border-secondary-200">
                <span className="text-xs text-secondary-700 font-medium">{label}</span>
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View</a>
                ) : (
                  <span className="text-xs text-secondary-400">Not uploaded</span>
                )}
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Rejection reason */}
      {seller.status === 'REJECTED' && seller.rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <p className="text-sm font-semibold text-red-700">Rejection Reason</p>
          <p className="text-sm text-red-600 mt-1">{seller.rejectionReason}</p>
        </div>
      )}

      {/* Confirm modal */}
      <ConfirmDialog
        isOpen={!!modal}
        onClose={() => { setModal(null); setReason('') }}
        onConfirm={handleAction}
        title={modal === 'approve' ? 'Approve Seller' : modal === 'reactivate' ? 'Reactivate Seller' : modal === 'block' ? 'Block Seller' : 'Reject Seller'}
        description={`This action will ${modal} ${seller.shopName} on the platform.`}
        variant={modal === 'approve' || modal === 'reactivate' ? 'success' : 'danger'}
        confirmLabel={modal?.charAt(0).toUpperCase() + (modal?.slice(1) ?? '')}
        loading={isPending}
      >
        {(modal === 'block' || modal === 'reject') && (
          <Input label="Reason (required)" placeholder="Enter reason…" value={reason} onChange={(e) => setReason(e.target.value)} />
        )}
      </ConfirmDialog>
    </div>
  )
}