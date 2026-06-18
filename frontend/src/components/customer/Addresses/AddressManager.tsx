import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdAdd, MdEdit, MdDelete, MdLocationOn, MdHome, MdWork, MdCheckCircle } from 'react-icons/md'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { userService } from '@/services/userService'
import { addressSchema, type AddressFormData } from '@/lib/validationSchemas'
import { INDIAN_STATES } from '@/lib/constants'
import toast from 'react-hot-toast'
import type { Address } from '@/types/user.types'

const TYPE_ICON: Record<string, React.ElementType> = { HOME: MdHome, WORK: MdWork, OTHER: MdLocationOn }
const TYPE_OPTIONS = [
  { label: 'Home',  value: 'HOME'  },
  { label: 'Work',  value: 'WORK'  },
  { label: 'Other', value: 'OTHER' },
]
const STATE_OPTIONS = INDIAN_STATES.map((s) => ({ label: s, value: s }))

export function AddressManager() {
  const qc = useQueryClient()
  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => { const { data } = await userService.getAddresses(); return data.data },
  })

  const [formOpen, setFormOpen]     = useState(false)
  const [editing, setEditing]       = useState<Address | null>(null)
  const [deleteId, setDeleteId]     = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'India', addressType: 'HOME' },
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['addresses'] })

  const createMutation = useMutation({
    mutationFn: (data: AddressFormData) => userService.createAddress(data),
    onSuccess: () => { invalidate(); setFormOpen(false); toast.success('Address added.') },
    onError:   () => toast.error('Failed to add address.'),
  })
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddressFormData }) => userService.updateAddress(id, data),
    onSuccess: () => { invalidate(); setFormOpen(false); toast.success('Address updated.') },
    onError:   () => toast.error('Failed to update address.'),
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => userService.deleteAddress(id),
    onSuccess: () => { invalidate(); setDeleteId(null); toast.success('Address removed.') },
    onError:   () => toast.error('Failed to delete address.'),
  })
  const defaultMutation = useMutation({
    mutationFn: (id: string) => userService.setDefaultAddress(id),
    onSuccess: () => { invalidate(); toast.success('Default address updated.') },
  })

  const openCreate = () => { reset({ country: 'India', addressType: 'HOME', isDefault: addresses.length === 0 }); setEditing(null); setFormOpen(true) }
  const openEdit   = (a: Address) => { reset(a); setEditing(a); setFormOpen(true) }

  const onSubmit = (data: AddressFormData) => {
    if (editing) updateMutation.mutate({ id: editing.id, data })
    else         createMutation.mutate(data)
  }

  if (isLoading) return <SectionLoader message="Loading addresses…" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-secondary-900">Saved Addresses</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Manage your delivery addresses</p>
        </div>
        <Button size="sm" icon={<MdAdd size={16} />} onClick={openCreate}>Add Address</Button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState icon={<MdLocationOn size={32} />} title="No addresses saved" description="Add a delivery address to speed up checkout." action={{ label: 'Add Address', onClick: openCreate }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => {
            const Icon = TYPE_ICON[addr.addressType] ?? MdLocationOn
            return (
              <div key={addr.id} className={`relative bg-white rounded-2xl border-2 shadow-card p-4 ${addr.isDefault ? 'border-primary-400' : 'border-secondary-200'}`}>
                {addr.isDefault && (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-2xs font-medium text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
                    <MdCheckCircle size={12} /> Default
                  </span>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-secondary-100 flex items-center justify-center">
                    <Icon size={16} className="text-secondary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-secondary-900">{addr.fullName}</p>
                    <Badge size="sm" variant="secondary">{addr.addressType}</Badge>
                  </div>
                </div>
                <p className="text-sm text-secondary-600 mt-2">{addr.addressLine1}{addr.addressLine2 && `, ${addr.addressLine2}`}</p>
                <p className="text-sm text-secondary-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                <p className="text-sm text-secondary-500 mt-1">📞 {addr.mobileNumber}</p>

                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-secondary-100">
                  <Button size="xs" variant="outline" icon={<MdEdit size={13} />} onClick={() => openEdit(addr)}>Edit</Button>
                  <Button size="xs" variant="ghost" icon={<MdDelete size={13} />} className="hover:text-danger-500" onClick={() => setDeleteId(addr.id)}>Remove</Button>
                  {!addr.isDefault && (
                    <Button size="xs" variant="ghost" onClick={() => defaultMutation.mutate(addr.id)}>Set Default</Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Form modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Address' : 'Add New Address'}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button loading={createMutation.isPending || updateMutation.isPending} onClick={handleSubmit(onSubmit)}>
              {editing ? 'Save Changes' : 'Add Address'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" required {...register('fullName')} error={errors.fullName?.message} />
            <Input label="Mobile Number" required {...register('mobileNumber')} error={errors.mobileNumber?.message} />
          </div>
          <Input label="Address Line 1" required {...register('addressLine1')} error={errors.addressLine1?.message} />
          <Input label="Address Line 2" {...register('addressLine2')} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="City" required {...register('city')} error={errors.city?.message} />
            <Select label="State" required options={STATE_OPTIONS} {...register('state')} placeholder="Select state…" error={errors.state?.message} />
            <Input label="Pincode" required {...register('pincode')} error={errors.pincode?.message} />
          </div>
          <Select label="Address Type" options={TYPE_OPTIONS} {...register('addressType')} />
          <label className="flex items-center gap-2 text-sm text-secondary-700 cursor-pointer">
            <input type="checkbox" {...register('isDefault')} className="rounded text-primary-600" />
            Set as default address
          </label>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId!)}
        title="Remove Address"
        description="This address will be permanently removed from your account."
        loading={deleteMutation.isPending}
      />
    </div>
  )
}