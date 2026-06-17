import React, { useState } from 'react'
import {
  MdCardMembership, MdSearch, MdWarning, MdCheckCircle,
  MdBlock, MdWavingHand, MdExtension,
} from 'react-icons/md'
import { Input, Select } from '@/components/ui/Input'
import { Table, type TableColumn } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { SectionLoader } from '@/components/ui/Spinner'
import { useAdminSubscriptions } from '@/hooks/useAdminDashboard'
import { useWaiveSubscription, useExpiringSubscriptions } from '@/hooks/useSubscription'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/formatters'
import type { SellerSubscription } from '@/types/subscription.types'

const STATUS_OPTIONS = [
  { label: 'All Statuses',  value: '' },
  { label: 'Active',        value: 'ACTIVE' },
  { label: 'Expired',       value: 'EXPIRED' },
  { label: 'Cancelled',     value: 'CANCELLED' },
  { label: 'Waived',        value: 'WAIVED' },
  { label: 'Pending',       value: 'PENDING' },
]

const statusVariant = (s: string): 'success' | 'danger' | 'warning' | 'secondary' | 'info' => {
  if (s === 'ACTIVE')    return 'success'
  if (s === 'EXPIRED')   return 'danger'
  if (s === 'WAIVED')    return 'info'
  if (s === 'PENDING')   return 'warning'
  return 'secondary'
}

export function SellerSubscriptionAdmin() {
  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('')
  const [waiveTarget, setWaiveTarget] = useState<SellerSubscription | null>(null)
  const [waiveReason, setWaiveReason] = useState('')
  const debouncedSearch         = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(20)

  const { data, isLoading }           = useAdminSubscriptions({ search: debouncedSearch, status: status || undefined, page, size })
  const { data: expiringList }        = useExpiringSubscriptions(7)
  const waiveMutation                 = useWaiveSubscription()

  React.useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  const handleWaive = () => {
    if (!waiveTarget || !waiveReason.trim()) return
    waiveMutation.mutate(
      { sellerId: waiveTarget.sellerId, reason: waiveReason },
      { onSuccess: () => { setWaiveTarget(null); setWaiveReason('') } },
    )
  }

  const columns: TableColumn<SellerSubscription>[] = [
    {
      key: 'seller', header: 'Seller', width: '220px',
      render: (s) => (
        <div>
          <p className="text-sm font-semibold text-secondary-900">{s.sellerShopName}</p>
          <p className="text-xs text-secondary-500">{s.planName}</p>
        </div>
      ),
    },
    {
      key: 'amount', header: 'Amount', align: 'right',
      render: (s) => (
        <span className="text-sm font-semibold text-secondary-900">
          {s.isWaived ? <span className="text-info-600 font-medium">Waived</span> : formatCurrency(s.amount)}
        </span>
      ),
    },
    {
      key: 'status', header: 'Status',
      render: (s) => <Badge variant={statusVariant(s.status)}>{s.status}</Badge>,
    },
    {
      key: 'period', header: 'Validity',
      render: (s) => (
        <div>
          <p className="text-xs text-secondary-700">{formatDate(s.startDate)} → {formatDate(s.endDate)}</p>
          {s.isExpired ? (
            <p className="text-xs text-danger-600 font-medium mt-0.5">Expired</p>
          ) : (
            <p className={`text-xs font-medium mt-0.5 ${s.daysRemaining <= 7 ? 'text-amber-600' : 'text-success-600'}`}>
              {s.daysRemaining}d remaining
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'actions', header: '', align: 'right',
      render: (s) => (
        <Button
          size="xs"
          variant="outline"
          icon={<MdWavingHand size={13} />}
          disabled={s.isWaived}
          onClick={(e) => { e.stopPropagation(); setWaiveTarget(s) }}
        >
          Waive
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Seller Subscriptions</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{totalElements} subscription records</p>
        </div>
      </div>

      {/* Expiry warning banner */}
      {expiringList && expiringList.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <MdWarning size={20} className="text-amber-500" />
            <p className="text-sm font-semibold text-amber-800">
              {expiringList.length} subscription{expiringList.length > 1 ? 's' : ''} expiring within 7 days
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {expiringList.slice(0, 6).map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-amber-100">
                <span className="text-sm font-medium text-secondary-800">{s.sellerShopName}</span>
                <span className={`text-xs font-semibold ${s.daysRemaining <= 3 ? 'text-danger-600' : 'text-amber-600'}`}>
                  {s.daysRemaining}d left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input placeholder="Search by seller name…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<MdSearch size={16} />} />
        </div>
        <div className="w-44">
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <Table
          columns={columns}
          data={data?.content ?? []}
          isLoading={isLoading}
          rowKey={(s) => s.id}
          emptyTitle="No subscriptions found"
          emptyDescription="Adjust filters or check back later."
        />
        <div className="p-4 border-t border-secondary-100">
          <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
        </div>
      </div>

      {/* Waive modal */}
      <Modal
        isOpen={!!waiveTarget}
        onClose={() => { setWaiveTarget(null); setWaiveReason('') }}
        title="Waive Subscription Fee"
        description={`Manually waive the subscription fee for ${waiveTarget?.sellerShopName}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => { setWaiveTarget(null); setWaiveReason('') }}>Cancel</Button>
            <Button
              variant="primary"
              icon={<MdWavingHand size={16} />}
              disabled={!waiveReason.trim()}
              loading={waiveMutation.isPending}
              onClick={handleWaive}
            >
              Confirm Waiver
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="bg-info-50 border border-blue-100 rounded-xl p-3">
            <p className="text-sm text-blue-700">
              The seller's subscription will be marked as <strong>Waived</strong> and they will
              continue to have full platform access without payment.
            </p>
          </div>
          <Input
            label="Reason for Waiver"
            required
            placeholder="e.g., Promotional period, loyalty reward…"
            value={waiveReason}
            onChange={(e) => setWaiveReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  )
}