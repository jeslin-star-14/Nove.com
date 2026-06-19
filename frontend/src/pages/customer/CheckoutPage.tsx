import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { MdLocationOn, MdAdd, MdPayment, MdLocalShipping, MdCheckCircle } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { SectionLoader } from '@/components/ui/Spinner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userService } from '@/services/userService'
import { useCart } from '@/hooks/useCart'
import { usePlaceOrder } from '@/hooks/useOrders'
import { useRazorpay } from '@/hooks/useRazorpay'
import { addressSchema, type AddressFormData } from '@/lib/validationSchemas'
import { INDIAN_STATES } from '@/lib/constants'
import { formatCurrency } from '@/lib/formatters'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import type { Address } from '@/types/user.types'
import type { PaymentMethod } from '@/types/order.types'

const STATE_OPTIONS = INDIAN_STATES.map((s) => ({ label: s, value: s }))

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { cart, isLoading: cartLoading } = useCart()
  const placeOrderMutation = usePlaceOrder()
  const { pay, processing: paymentProcessing } = useRazorpay()
  const qc = useQueryClient()

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod]         = useState<PaymentMethod>('RAZORPAY')
  const [addressModalOpen, setAddressModalOpen]   = useState(false)
  const [placing, setPlacing]                     = useState(false)

  const { data: addresses = [], isLoading: addressesLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => { const { data } = await userService.getAddresses(); return data.data },
  })

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0]
      setSelectedAddressId(defaultAddr.id)
    }
  }, [addresses, selectedAddressId])

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'India', addressType: 'HOME' },
  })

  const createAddressMutation = useMutation({
    mutationFn: (data: AddressFormData) => userService.createAddress(data),
    onSuccess: ({ data }) => {
      qc.invalidateQueries({ queryKey: ['addresses'] })
      setSelectedAddressId(data.data.id)
      setAddressModalOpen(false)
      reset()
      toast.success('Address added.')
    },
    onError: () => toast.error('Failed to add address.'),
  })

  if (cartLoading || addressesLoading) return <SectionLoader message="Loading checkout…" />

  if (!cart || cart.items.length === 0) {
    navigate('/customer/cart')
    return null
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) { toast.error('Please select a delivery address.'); return }
    setPlacing(true)

    const orderPayload = {
      addressId: selectedAddressId,
      items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
      paymentMethod,
      couponCode: cart.couponCode,
    }

    try {
      const order = await placeOrderMutation.mutateAsync(orderPayload)
      const createdOrder = order.data.data

      if (paymentMethod === 'CASH_ON_DELIVERY') {
        navigate('/customer/order-success', { state: { orderId: createdOrder.id, orderCode: createdOrder.orderCode } })
      } else {
        // Razorpay flow
        await pay({
          orderId: createdOrder.id,
          orderCode: createdOrder.orderCode,
          onSuccess: () => {
            navigate('/customer/order-success', { state: { orderId: createdOrder.id, orderCode: createdOrder.orderCode } })
          },
          onFailure: () => setPlacing(false),
        })
      }
    } catch {
      toast.error('Failed to place order. Please try again.')
      setPlacing(false)
    }
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-xl font-bold text-secondary-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Delivery address */}
          <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2">
                <MdLocationOn size={18} className="text-primary-600" /> Delivery Address
              </h3>
              <Button size="xs" variant="outline" icon={<MdAdd size={14} />} onClick={() => setAddressModalOpen(true)}>Add New</Button>
            </div>

            {addresses.length === 0 ? (
              <p className="text-sm text-secondary-500 py-4 text-center">No addresses saved. Add one to continue.</p>
            ) : (
              <div className="space-y-2">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${selectedAddressId === addr.id ? 'border-primary-400 bg-primary-50' : 'border-secondary-200'}`}
                  >
                    <input type="radio" name="address" checked={selectedAddressId === addr.id} onChange={() => setSelectedAddressId(addr.id)} className="mt-1 text-primary-600" />
                    <div>
                      <p className="text-sm font-medium text-secondary-900">{addr.fullName} <span className="text-xs text-secondary-400">({addr.addressType})</span></p>
                      <p className="text-sm text-secondary-600 mt-0.5">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <p className="text-xs text-secondary-500 mt-0.5">📞 {addr.mobileNumber}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Payment method */}
          <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
            <h3 className="text-sm font-semibold text-secondary-900 flex items-center gap-2 mb-4">
              <MdPayment size={18} className="text-primary-600" /> Payment Method
            </h3>
            <div className="space-y-2">
              {[
                { value: 'RAZORPAY', label: 'Pay Online (Card / UPI / Net Banking)', desc: 'Secure payment via Razorpay' },
                { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
              ].map((opt) => (
                <label key={opt.value} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === opt.value ? 'border-primary-400 bg-primary-50' : 'border-secondary-200'}`}>
                  <input type="radio" name="payment" checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value as PaymentMethod)} className="mt-1 text-primary-600" />
                  <div>
                    <p className="text-sm font-medium text-secondary-900">{opt.label}</p>
                    <p className="text-xs text-secondary-500 mt-0.5">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Items review */}
          <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
            <div className="px-5 py-3 border-b border-secondary-100 bg-secondary-50">
              <h3 className="text-sm font-semibold text-secondary-900">Order Items ({cart.totalItems})</h3>
            </div>
            <div className="divide-y divide-secondary-100">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-3 p-4">
                  <div className="w-14 h-14 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
                    {item.productImageUrl ? <img src={item.productImageUrl} alt={item.productTitle} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-secondary-900 line-clamp-1">{item.productTitle}</p>
                    <p className="text-xs text-secondary-500">Sold by {item.sellerShopName} · Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-secondary-900">{formatCurrency((item.discountedPrice ?? item.price) * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Order summary + place order */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5 h-fit">
          <h3 className="text-sm font-semibold text-secondary-900 mb-4">Order Summary</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-secondary-600"><span>Subtotal</span><span>{formatCurrency(cart.subtotal)}</span></div>
            <div className="flex justify-between text-sm text-secondary-600"><span>Delivery</span><span>{cart.totalDeliveryCharge === 0 ? <span className="text-success-600">FREE</span> : formatCurrency(cart.totalDeliveryCharge)}</span></div>
            {cart.totalDiscount > 0 && <div className="flex justify-between text-sm text-success-600"><span>Discount</span><span>- {formatCurrency(cart.totalDiscount)}</span></div>}
            <div className="flex justify-between text-lg font-bold text-secondary-900 pt-3 border-t border-secondary-200"><span>Total</span><span>{formatCurrency(cart.totalAmount)}</span></div>
          </div>

          <Button
            fullWidth size="lg" className="mt-5"
            icon={<MdCheckCircle size={18} />}
            loading={placing || paymentProcessing || placeOrderMutation.isPending}
            disabled={!selectedAddressId}
            onClick={handlePlaceOrder}
          >
            {paymentMethod === 'CASH_ON_DELIVERY' ? 'Place Order' : 'Pay & Place Order'}
          </Button>

          <p className="text-xs text-secondary-400 text-center mt-3 flex items-center justify-center gap-1">
            <MdLocalShipping size={14} /> Estimated delivery: {cart.items[0]?.estimatedDeliveryDays ?? 5} days
          </p>
        </div>
      </div>

      {/* New address modal */}
      <Modal
        isOpen={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        title="Add New Address"
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddressModalOpen(false)}>Cancel</Button>
            <Button loading={createAddressMutation.isPending} onClick={handleSubmit((d) => createAddressMutation.mutate(d))}>Save Address</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit((d) => createAddressMutation.mutate(d))}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" required {...register('fullName')} error={errors.fullName?.message} />
            <Input label="Mobile Number" required {...register('mobileNumber')} error={errors.mobileNumber?.message} />
          </div>
          <Input label="Address Line 1" required {...register('addressLine1')} error={errors.addressLine1?.message} />
          <Input label="Address Line 2" {...register('addressLine2')} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="City" required {...register('city')} error={errors.city?.message} />
            <Select label="State" required options={STATE_OPTIONS} {...register('state')} placeholder="Select…" error={errors.state?.message} />
            <Input label="Pincode" required {...register('pincode')} error={errors.pincode?.message} />
          </div>
        </form>
      </Modal>
    </div>
  )
}