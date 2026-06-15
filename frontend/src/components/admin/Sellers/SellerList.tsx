import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdSearch, MdFilterList, MdCheckCircle, MdBlock, MdPause, MdRefresh, MdVisibility } from 'react-icons/md'
import { Table, type TableColumn } from '@/components/ui/Table'
import { SellerStatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Pagination } from '@/components/ui/Pagination'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useAllSellers, useSellerActions } from '@/hooks/useAdminDashboard'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDate } from '@/lib/formatters'
import type { SellerSummary } from '@/types/seller.types'

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'Pending Approval', value: 'PENDING_APPROVAL' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Blocked', value: 'BLOCKED' },
  { label: 'Suspended', value: 'SUSPENDED' },
  { label: 'Rejected', value: 'REJECTED' },
]

export function SellerList() {
  const navigate = useNavigate()
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('')
  const [confirm, setConfirm]   = useState<{ type: string; seller: SellerSummary | null }>({ type: '', seller: null })
  const [reason, setReason]     = useState('')
  const debouncedSearch         = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(15)

  const { data, isLoading } = useAllSellers({ search: debouncedSearch, status: status || undefined, page, size })
  const { approveMutation, rejectMutation, blockMutation, suspendMutation, reactivateMutation } = useSellerActions()

  React.useEffect(() => {
    if (data) setMeta(data.totalPages, data.totalElements)
  }, [data, setMeta])

  const columns: TableColumn<SellerSummary>[] = [
    {
      key: 'shop', header: 'Shop', width: '220px',
      render: (s) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-bold shrink-0">
            {s.shopName.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-semibold text-secondary-900">{s.shopName}</p>
            <p className="text-xs text-secondary-500">{s.fullName}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (s) => <span className="text-sm text-secondary-600">{s.email}</span> },
    {
      key: 'location', header: 'Location',
      render: (s) => <span className="text-sm text-secondary-600">{[s.businessCity, s.businessState].filter(Boolean).join(', ') || '—'}</span>,
    },
    { key: 'products', header: 'Products', align: 'center', render: (s) => <span className="text-sm font-medium">{s.totalProducts}</span> },
    { key: 'status',   header: 'Status',   render: (s) => <SellerStatusBadge status={s.status} /> },
    { key: 'joined',   header: 'Joined',   render: (s) => <span className="text-xs text-secondary-500">{formatDate(s.createdAt)}</span> },
    {
      key: 'actions', header: 'Actions', align: 'right',
      render: (s) => (
        <div className="flex items-center gap-1 justify-end">
          <Button size="xs" variant="ghost" icon={<MdVisibility size={14} />} onClick={(e) => { e.stopPropagation(); navigate(`/admin/sellers/${s.id}`) }} />
          {s.status === 'PENDING_APPROVAL' && (
            <Button size="xs" variant="success" onClick={(e) => { e.stopPropagation(); setConfirm({ type: 'approve', seller: s }) }}>
              Approve
            </Button>
          )}
          {s.status === 'ACTIVE' && (
            <Button size="xs" variant="danger" onClick={(e) => { e.stopPropagation(); setConfirm({ type: 'block', seller: s }) }}>
              Block
            </Button>
          )}
          {s.status === 'BLOCKED' && (
            <Button size="xs" variant="primary" onClick={(e) => { e.stopPropagation(); setConfirm({ type: 'reactivate', seller: s }) }}>
              Reactivate
            </Button>
          )}
        </div>
      ),
    },
  ]

  const handleConfirm = () => {
    if (!confirm.seller) return
    const id = confirm.seller.id
    if (confirm.type === 'approve')    approveMutation.mutate(id, { onSuccess: () => setConfirm({ type: '', seller: null }) })
    if (confirm.type === 'reject')     rejectMutation.mutate({ id, reason }, { onSuccess: () => { setConfirm({ type: '', seller: null }); setReason('') } })
    if (confirm.type === 'block')      blockMutation.mutate({ id, reason }, { onSuccess: () => { setConfirm({ type: '', seller: null }); setReason('') } })
    if (confirm.type === 'reactivate') reactivateMutation.mutate(id, { onSuccess: () => setConfirm({ type: '', seller: null }) })
  }

  const isPending = approveMutation.isPending || rejectMutation.isPending || blockMutation.isPending || reactivateMutation.isPending

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Sellers</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{totalElements} total sellers on the platform</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input placeholder="Search by shop, name or email…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<MdSearch size={16} />} />
        </div>
        <div className="w-48">
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All Statuses" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <Table
          columns={columns}
          data={data?.content ?? []}
          isLoading={isLoading}
          rowKey={(s) => s.id}
          onRowClick={(s) => navigate(`/admin/sellers/${s.id}`)}
          emptyTitle="No sellers found"
          emptyDescription="Try adjusting your filters."
        />
        <div className="p-4 border-t border-secondary-100">
          <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
        </div>
      </div>

      {/* Confirm dialog */}
      <ConfirmDialog
        isOpen={!!confirm.seller}
        onClose={() => { setConfirm({ type: '', seller: null }); setReason('') }}
        onConfirm={handleConfirm}
        title={
          confirm.type === 'approve'    ? 'Approve Seller' :
          confirm.type === 'block'      ? 'Block Seller'   :
          confirm.type === 'reactivate' ? 'Reactivate Seller' : 'Reject Seller'
        }
        description={`Are you sure you want to ${confirm.type} ${confirm.seller?.shopName}?`}
        variant={confirm.type === 'approve' || confirm.type === 'reactivate' ? 'success' : 'danger'}
        confirmLabel={confirm.type.charAt(0).toUpperCase() + confirm.type.slice(1)}
        loading={isPending}
      >
        {(confirm.type === 'block' || confirm.type === 'reject') && (
          <Input
            label="Reason"
            placeholder="Provide a reason…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        )}
      </ConfirmDialog>
    </div>
  )
}