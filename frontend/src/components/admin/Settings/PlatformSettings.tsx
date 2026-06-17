import React from 'react'
import { useForm } from 'react-hook-form'
import { MdSave, MdSettings, MdPayment, MdLocalShipping, MdSecurity, MdBusiness } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { SectionLoader } from '@/components/ui/Spinner'
import { usePlatformSettings } from '@/hooks/useAdminDashboard'
import { adminService } from '@/services/adminService'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import type { PlatformSettings } from '@/types/admin.types'

function Section({ icon: Icon, title, description, children }: {
  icon: React.ElementType; title: string; description: string; children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
      <div className="flex items-start gap-3 px-5 py-4 border-b border-secondary-100 bg-secondary-50">
        <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
          <Icon size={18} className="text-primary-600" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-secondary-900">{title}</h3>
          <p className="text-xs text-secondary-500 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

export function PlatformSettingsPage() {
  const qc                            = useQueryClient()
  const { data: settings, isLoading } = usePlatformSettings()
  const [saving, setSaving]           = React.useState(false)

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm<PlatformSettings>()

  React.useEffect(() => { if (settings) reset(settings) }, [settings, reset])

  const onSubmit = async (data: PlatformSettings) => {
    setSaving(true)
    try {
      await adminService.updateSettings(data)
      qc.invalidateQueries({ queryKey: ['admin', 'settings'] })
      toast.success('Settings saved successfully.')
    } catch { toast.error('Failed to save settings.') }
    finally  { setSaving(false) }
  }

  if (isLoading) return <SectionLoader message="Loading settings…" />

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Platform Settings</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Configure global platform behaviour and policies</p>
        </div>
        <Button icon={<MdSave size={18} />} loading={saving} disabled={!isDirty} onClick={handleSubmit(onSubmit)}>
          Save Changes
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* General */}
        <Section icon={MdBusiness} title="General Information" description="Basic platform identity settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Platform Name"    {...register('siteName')} />
            <Input label="Tagline"          {...register('siteTagline')} />
            <Input label="Support Email"    type="email" {...register('supportEmail')} />
            <Input label="Support Phone"    {...register('supportPhone')} />
          </div>
        </Section>

        {/* Payments */}
        <Section icon={MdPayment} title="Payments & Commissions" description="Configure revenue and tax settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Platform Commission (%)" type="number" step="0.1" {...register('platformCommissionPercent', { valueAsNumber: true })} hint="Percentage taken from each order" />
            <Input label="GST Rate (%)"             type="number" step="0.1" {...register('gstPercent', { valueAsNumber: true })} />
            <Input label="Min Order Amount (₹)"     type="number" {...register('minOrderAmount', { valueAsNumber: true })} />
            <Input label="Max Order Amount (₹)"     type="number" {...register('maxOrderAmount', { valueAsNumber: true })} />
          </div>
          <label className="flex items-center gap-2 text-sm text-secondary-700 cursor-pointer mt-4">
            <input type="checkbox" {...register('codAvailable')} className="rounded text-primary-600" />
            Enable Cash on Delivery (COD)
          </label>
        </Section>

        {/* Delivery */}
        <Section icon={MdLocalShipping} title="Delivery Settings" description="Default shipping configuration">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Default Delivery Charge (₹)" type="number" {...register('defaultDeliveryCharge', { valueAsNumber: true })} />
            <Input label="Free Delivery Threshold (₹)" type="number" {...register('freeDeliveryThreshold', { valueAsNumber: true })} hint="Orders above this amount get free delivery" />
          </div>
        </Section>

        {/* Security */}
        <Section icon={MdSecurity} title="Cart & Security" description="Cart limits and security settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Max Cart Items" type="number" {...register('maxCartItems', { valueAsNumber: true })} />
          </div>
          <div className="mt-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register('maintenanceMode')} className="rounded text-danger-600" />
              <span>
                <span className="font-medium text-secondary-900">Maintenance Mode</span>
                <span className="text-secondary-500 ml-2 text-xs">Platform will be inaccessible to customers and sellers</span>
              </span>
            </label>
          </div>
        </Section>

        <div className="flex justify-end pb-6">
          <Button type="submit" icon={<MdSave size={18} />} loading={saving} disabled={!isDirty}>
            Save All Settings
          </Button>
        </div>
      </form>
    </div>
  )
}