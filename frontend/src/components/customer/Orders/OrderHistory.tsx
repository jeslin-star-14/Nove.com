import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { MdSearch, MdVisibility, MdReceiptLong, MdShoppingBag } from 'react-icons/md'
import { Input, Select } from '@/components/ui/Input'
import { OrderStatusBadge } from '@/components/ui/OrderStatusBadge'
import { Button } from '@/components/ui/Button'
import { Pagination } from '@/components/ui/Pagination'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useMyOrders } from '@/hooks/useOrders'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { orderService } from '@/services/orderService'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = [
  { label: 'All Orders',  value: '' },
  { label: 'Active',      value: 'ACTIVE' },
  { label: 'Delivered',   value: 'DELIVERED' },
  { label: 'Cancelled',   value: 'CANCELLED' },
]

export function OrderHistory() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const debouncedSearch     = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(8)

  const { data, isLoading } = useMyOrders({ search: debouncedSearch, status: status || undefined, page, size })

  React.useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  const handleInvoice = async (orderId: string, orderCode: string) => {
    try {
      const res = await orderService.downloadInvoice(orderId)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a   = document.createElement('a')
      a.href = url; a.download = `invoice-${orderCode}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error('Failed to download invoice.') }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-secondary-900">My Orders</h1>
        <p className="text-sm text-secondary-500 mt-0.5">{totalElements} order{totalElements !== 1 ? 's' : ''} placed</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[180px]">
          <Input placeholder="Search by order code or product…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<MdSearch size={16} />} />
        </div>
        <div className="w-40">
          <Select options={STATUS_OPTIONS} value={status} onChange={(e) => setStatus(e.target.value)} />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <SectionLoader message="Loading orders…" />
      ) : !data?.content?.length ? (
        <EmptyState icon={<MdShoppingBag size={32} />} title="No orders found" description="You haven't placed any orders yet." action={{ label: 'Start Shopping', onClick: () => {} }} />
      ) : (
        <div className="space-y-3">
          {data.content.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-secondary-100 bg-secondary-50">
                <div className="flex items-center gap-4 text-xs text-secondary-500">
                  <span>Order <strong className="text-secondary-800">#{order.orderCode}</strong></span>
                  <span>Placed on {formatDate(order.createdAt)}</span>
                </div>
                <OrderStatusBadge status={order.orderStatus} size="sm" />
              </div>

              <div className="p-5">
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {order.items.slice(0, 4).map((item) => (
                    <div key={item.id} className="w-16 h-16 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
                      {item.productImageUrl ? <img src={item.productImageUrl} alt={item.productTitle} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">🛍️</div>}
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="w-16 h-16 rounded-xl bg-secondary-100 shrink-0 flex items-center justify-center text-sm font-semibold text-secondary-500">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                  <div>
                    <p className="text-sm text-secondary-600">{order.items.length} item{order.items.length > 1 ? 's' : ''}</p>
                    <p className="text-base font-bold text-secondary-900">{formatCurrency(order.totalAmount)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" icon={<MdReceiptLong size={15} />} onClick={() => handleInvoice(order.id, order.orderCode)}>
                      Invoice
                    </Button>
                    <Link to={`/customer/orders/${order.id}`}>
                      <Button size="sm" icon={<MdVisibility size={15} />}>View Details</Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
      )}
    </div>
  )
}