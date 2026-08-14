import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  MdArrowBack, MdReceiptLong, MdCancel, MdStore, MdLocationOn,
  MdRateReview,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { OrderStatusBadge, OrderTrackingTimeline } from '@/components/ui/OrderStatusBadge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { SectionLoader } from '@/components/ui/Spinner'
import { useMyOrder, useCancelOrder } from '@/hooks/useOrders'
import { orderService } from '@/services/orderService'
import { formatCurrency, formatDateTime } from '@/lib/formatters'
import { PAYMENT_METHOD_LABELS } from '@/lib/constants'
import toast from 'react-hot-toast'

const CANCELLABLE_STATUSES = ['PENDING', 'CONFIRMED', 'ACCEPTED', 'PACKED']

export function OrderTracking() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: order, isLoading } = useMyOrder(id!)
  const cancelMutation = useCancelOrder()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason]         = useState('')
  const [downloading, setDownloading] = useState(false)

  if (isLoading) return <SectionLoader message="Loading order…" />
  if (!order) return <div className="text-center py-16 text-secondary-500">Order not found.</div>

  const canCancel = CANCELLABLE_STATUSES.includes(order.orderStatus)

  const handleInvoice = async () => {
    setDownloading(true)
    try {
      const res = await orderService.downloadInvoice(order.id)
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a')
      a.href = url; a.download = `invoice-${order.orderCode}.pdf`; a.click()
      URL.revokeObjectURL(url)
    } catch { toast.error('Failed to download invoice.') }
    finally { setDownloading(false) }
  }

  // Group items by seller for "Sold By" display
  const sellerGroups = order.items.reduce<Record<string, typeof order.items>>((acc, item) => {
    (acc[item.sellerId] ??= []).push(item)
    return acc
  }, {})

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" icon={<MdArrowBack size={16} />} onClick={() => navigate(-1)}>Back</Button>
          <div>
            <h1 className="text-lg font-bold text-secondary-900">Order #{order.orderCode}</h1>
            <p className="text-xs text-secondary-500 mt-0.5">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <OrderStatusBadge status={order.orderStatus} size="lg" />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" icon={<MdReceiptLong size={16} />} loading={downloading} onClick={handleInvoice}>Download Invoice</Button>
        {canCancel && (
          <Button variant="danger" size="sm" icon={<MdCancel size={16} />} onClick={() => setCancelOpen(true)}>Cancel Order</Button>
        )}
      </div>

      {/* Tracking timeline */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
        <h3 className="text-sm font-semibold text-secondary-900 mb-5">Order Progress</h3>
        <OrderTrackingTimeline currentStatus={order.orderStatus} timeline={order.timeline} />
        {order.trackingNumber && (
          <div className="mt-4 p-3 bg-secondary-50 rounded-xl text-sm">
            <span className="text-secondary-500">Tracking Number: </span>
            <span className="font-medium text-secondary-900">{order.trackingNumber}</span>
          </div>
        )}
      </div>

      {/* Items grouped by seller */}
      {Object.entries(sellerGroups).map(([sellerId, items]) => (
        <div key={sellerId} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-secondary-100 bg-secondary-50">
            <MdStore size={16} className="text-primary-600" />
            <Link to={`/shops/${sellerId}`} className="text-sm font-semibold text-primary-700 hover:underline">
              Sold By: {items[0].sellerShopName}
            </Link>
          </div>
          <div className="divide-y divide-secondary-100">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 p-4">
                <div className="w-16 h-16 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
                  {item.productImageUrl ? <img src={item.productImageUrl} alt={item.productTitle} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">👗</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.productId}`} className="text-sm font-medium text-secondary-900 hover:text-primary-600">{item.productTitle}</Link>
                  <p className="text-xs text-secondary-500 mt-0.5">{item.brand}</p>
                  <div className="flex gap-2 mt-1">
                    {item.size  && <span className="text-2xs bg-secondary-100 px-1.5 py-0.5 rounded text-secondary-600">Size: {item.size}</span>}
                    {item.color && <span className="text-2xs bg-secondary-100 px-1.5 py-0.5 rounded text-secondary-600">Color: {item.color}</span>}
                  </div>
                  {order.orderStatus === 'DELIVERED' && (
                    <Link to={`/products/${item.productId}#review`} className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-medium mt-2">
                      <MdRateReview size={13} /> Write a Review
                    </Link>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-secondary-900">{formatCurrency(item.totalPrice)}</p>
                  <p className="text-xs text-secondary-500">Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Delivery + payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <h3 className="text-sm font-semibold text-secondary-900 mb-3 flex items-center gap-2"><MdLocationOn size={16} className="text-primary-600" /> Delivery Address</h3>
          <p className="text-sm font-medium text-secondary-900">{order.deliveryAddress.fullName}</p>
          <p className="text-sm text-secondary-600 mt-1">{order.deliveryAddress.addressLine1}{order.deliveryAddress.addressLine2 && `, ${order.deliveryAddress.addressLine2}`}</p>
          <p className="text-sm text-secondary-600">{order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.pincode}</p>
        </div>

        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <h3 className="text-sm font-semibold text-secondary-900 mb-3">Payment Summary</h3>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm text-secondary-600"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            <div className="flex justify-between text-sm text-secondary-600"><span>Delivery</span><span>{formatCurrency(order.deliveryCharge)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-sm text-success-600"><span>Discount</span><span>- {formatCurrency(order.discount)}</span></div>}
            <div className="flex justify-between text-base font-bold text-secondary-900 pt-2 border-t border-secondary-100"><span>Total</span><span>{formatCurrency(order.totalAmount)}</span></div>
          </div>
          <p className="text-xs text-secondary-500 mt-2">Paid via {PAYMENT_METHOD_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
        </div>
      </div>

      {/* Cancel modal */}
      <Modal
        isOpen={cancelOpen}
        onClose={() => { setCancelOpen(false); setReason('') }}
        title="Cancel Order"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Keep Order</Button>
            <Button variant="danger" disabled={!reason.trim()} loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate({ id: order.id, reason }, { onSuccess: () => setCancelOpen(false) })}>
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <Input label="Reason for cancellation" required placeholder="e.g., Changed my mind, ordered by mistake…" value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </div>
  )
}