import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdSearch, MdVisibility, MdFileDownload } from 'react-icons/md'
import { Input, Select } from '@/components/ui/Input'
import { Table, type TableColumn } from '@/components/ui/Table'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { useAdminOrders } from '@/hooks/useOrders'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { PAYMENT_METHOD_LABELS } from '@/lib/constants'
import type { Order } from '@/types/order.types'

const STATUS_OPTIONS = [
  { label: 'All Statuses',   value: '' },
  { label: 'Pending',        value: 'PENDING' },
  { label: 'Confirmed',      value: 'CONFIRMED' },
  { label: 'Packed',         value: 'PACKED' },
  { label: 'Shipped',        value: 'SHIPPED' },
  { label: 'Delivered',      value: 'DELIVERED' },
  { label: 'Cancelled',      value: 'CANCELLED' },
  { label: 'Refunded',       value: 'REFUNDED' },
]

const SORT_OPTIONS = [
  { label: 'Newest First',  value: 'createdAt,DESC' },
  { label: 'Oldest First',  value: 'createdAt,ASC' },
  { label: 'Highest Value', value: 'totalAmount,DESC' },
  { label: 'Lowest Value',  value: 'totalAmount,ASC' },
]

export function AdminOrderList() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('')
  const [sort, setSort]       = useState('createdAt,DESC')
  const debouncedSearch       = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(20)

  const { data, isLoading } = useAdminOrders({
    search: debouncedSearch,
    status: status || undefined,
    sort:   sort.split(',')[0],
    direction: sort.split(',')[1] as 'ASC' | 'DESC',
    page, size,
  })

  React.useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  const columns: TableColumn<Order>[] = [
    {
      key: 'order', header: 'Order', width: '160px',
      render: (o) => (
        <div>
          <p className="text-sm font-semibold text-secondary-900">#{o.orderCode}</p>
          <p className="text-xs text-secondary-500">{formatDateTime(o.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'customer', header: 'Customer',
      render: (o) => (
        <div>
          <p className="text-sm text-secondary-800 font-medium">{o.customerName}</p>
          <p className="text-xs text-secondary-500">{o.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'items', header: 'Items', align: 'center',
      render: (o) => <span className="text-sm text-secondary-700">{o.items?.length ?? 0}</span>,
    },
    {
      key: 'amount', header: 'Amount', align: 'right',
      render: (o) => (
        <div className="text-right">
          <p className="text-sm font-semibold text-secondary-900">{formatCurrency(o.totalAmount)}</p>
          <p className="text-xs text-secondary-500">{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</p>
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (o) => <OrderStatusBadge status={o.orderStatus} size="sm" /> },
    {
      key: 'payment', header: 'Payment',
      render: (o) => (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          o.paymentStatus === 'COMPLETED'  ? 'bg-success-50 text-success-700' :
          o.paymentStatus === 'FAILED'     ? 'bg-danger-50 text-danger-700'   :
          o.paymentStatus === 'REFUNDED'   ? 'bg-gray-50 text-gray-600'       :
          'bg-amber-50 text-amber-700'
        }`}>
          {o.paymentStatus}
        </span>
      ),
    },
    {
      key: 'actions', header: '', align: 'right',
      render: (o) => (
        <Button size="xs" variant="ghost" icon={<MdVisibility size={14} />}
          onClick={(e) => { e.stopPropagation(); navigate(`/admin/orders/${o.id}`) }}
        />
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">All Orders</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{totalElements.toLocaleString('en-IN')} total orders on the platform</p>
        </div>
        <Button variant="outline" size="sm" icon={<MdFileDownload size={16} />}>Export CSV</Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input placeholder="Search by order code or customer…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<MdSearch size={16} />} />
        </div>
        <div className="w-44">
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} />
        </div>
        <div className="w-44">
          <Select options={SORT_OPTIONS} value={sort} onChange={(e) => setSort(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <Table
          columns={columns}
          data={data?.content ?? []}
          isLoading={isLoading}
          rowKey={(o) => o.id}
          onRowClick={(o) => navigate(`/admin/orders/${o.id}`)}
          emptyTitle="No orders found"
          emptyDescription="Adjust your filters to see results."
        />
        <div className="p-4 border-t border-secondary-100">
          <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
        </div>
      </div>
    </div>
  )
}