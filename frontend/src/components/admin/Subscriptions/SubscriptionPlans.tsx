import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdAdd, MdEdit, MdDelete, MdCheckCircle, MdCardMembership } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { SectionLoader } from '@/components/ui/Spinner'
import { Badge } from '@/components/ui/Badge'
import { useAdminSubscriptionPlans, useCreateSubscriptionPlan, useUpdateSubscriptionPlan, useDeleteSubscriptionPlan, useExpiringSubscriptions } from '@/hooks/useSubscription'
import { subscriptionPlanSchema, type SubscriptionPlanFormData } from '@/lib/validationSchemas'
import { formatCurrency, formatDate } from '@/lib/formatters'
import type { SubscriptionPlan } from '@/types/subscription.types'

export function SubscriptionPlans() {
  const { data: plans, isLoading } = useAdminSubscriptionPlans()
  const { data: expiring }         = useExpiringSubscriptions(7)
  const createMutation             = useCreateSubscriptionPlan()
  const updateMutation             = useUpdateSubscriptionPlan()
  const deleteMutation             = useDeleteSubscriptionPlan()

  const [formOpen, setFormOpen]       = useState(false)
  const [editPlan, setEditPlan]       = useState<SubscriptionPlan | null>(null)
  const [deleteId, setDeleteId]       = useState<string | null>(null)
  const [featureInput, setFeatureInput] = useState('')
  const [features, setFeatures]       = useState<string[]>([])

  const { register, handleSubmit, reset, formState: { errors } } = useForm<SubscriptionPlanFormData>({
    resolver: zodResolver(subscriptionPlanSchema),
    defaultValues: { features: [] },
  })

  const openCreate = () => { reset(); setFeatures([]); setEditPlan(null); setFormOpen(true) }
  const openEdit   = (p: SubscriptionPlan) => { reset({ name: p.name, description: p.description, monthlyPrice: p.monthlyPrice, features: p.features }); setFeatures(p.features); setEditPlan(p); setFormOpen(true) }

  const addFeature = () => {
    if (featureInput.trim()) { setFeatures((f) => [...f, featureInput.trim()]); setFeatureInput('') }
  }
  const removeFeature = (i: number) => setFeatures((f) => f.filter((_, idx) => idx !== i))

  const onSubmit = (data: SubscriptionPlanFormData) => {
    const payload = { ...data, features }
    const opts    = { onSuccess: () => { setFormOpen(false); reset(); setFeatures([]) } }
    if (editPlan) updateMutation.mutate({ id: editPlan.id, data: payload }, opts)
    else          createMutation.mutate(payload, opts)
  }

  if (isLoading) return <SectionLoader message="Loading plans…" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Subscription Plans</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Manage seller subscription tiers and pricing</p>
        </div>
        <Button icon={<MdAdd size={18} />} onClick={openCreate}>New Plan</Button>
      </div>

      {/* Expiring soon alert */}
      {expiring && expiring.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-amber-500 text-xl">⚠</span>
          <div>
            <p className="text-sm font-semibold text-amber-800">{expiring.length} seller subscription{expiring.length > 1 ? 's' : ''} expiring within 7 days</p>
            <p className="text-xs text-amber-600 mt-0.5">Review and take action to avoid service disruption.</p>
          </div>
        </div>
      )}

      {/* Plans grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {(plans ?? []).map((plan) => (
          <div key={plan.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden hover:shadow-card-hover transition-shadow">
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 p-5">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <MdCardMembership size={22} className="text-white" />
                </div>
                <Badge variant={plan.isActive ? 'success' : 'secondary'}>{plan.isActive ? 'Active' : 'Inactive'}</Badge>
              </div>
              <h3 className="mt-3 text-lg font-bold text-white">{plan.name}</h3>
              <p className="text-sm text-white/70 mt-0.5">{plan.description}</p>
              <div className="mt-3">
                <span className="text-3xl font-bold text-white">{formatCurrency(plan.monthlyPrice)}</span>
                <span className="text-white/60 text-sm ml-1">/month</span>
              </div>
            </div>
            <div className="p-5">
              <ul className="space-y-2">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-secondary-700">
                    <MdCheckCircle size={16} className="text-success-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="flex gap-2 mt-5 pt-4 border-t border-secondary-100">
                <Button variant="outline" size="sm" fullWidth icon={<MdEdit size={14} />} onClick={() => openEdit(plan)}>Edit</Button>
                <Button variant="danger"  size="sm" icon={<MdDelete size={14} />} onClick={() => setDeleteId(plan.id)} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Plan form modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editPlan ? 'Edit Plan' : 'Create Plan'}
        size="md"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button loading={createMutation.isPending || updateMutation.isPending} onClick={handleSubmit(onSubmit)}>
              {editPlan ? 'Update Plan' : 'Create Plan'}
            </Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Plan Name" required {...register('name')} error={errors.name?.message} />
          <Input label="Description" {...register('description')} error={errors.description?.message} />
          <Input label="Monthly Price (₹)" type="number" required {...register('monthlyPrice', { valueAsNumber: true })} error={errors.monthlyPrice?.message} />
          <div>
            <label className="block text-sm font-medium text-secondary-700 mb-1.5">Features</label>
            <div className="flex gap-2 mb-2">
              <input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature() } }}
                placeholder="Add a feature and press Enter…"
                className="flex-1 h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
              <Button type="button" size="sm" variant="outline" onClick={addFeature}>Add</Button>
            </div>
            <div className="space-y-1.5">
              {features.map((f, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-1.5 bg-secondary-50 rounded-lg border border-secondary-200">
                  <span className="text-sm text-secondary-700">{f}</span>
                  <button type="button" onClick={() => removeFeature(i)} className="text-secondary-400 hover:text-danger-500 text-xs">✕</button>
                </div>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId!, { onSuccess: () => setDeleteId(null) })}
        title="Delete Plan"
        description="This will permanently delete the subscription plan. Active subscriptions on this plan will be unaffected."
        confirmLabel="Delete Plan"
        loading={deleteMutation.isPending}
      />
    </div>
  )
}