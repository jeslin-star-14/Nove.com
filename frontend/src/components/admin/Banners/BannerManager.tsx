import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { MdAdd, MdEdit, MdDelete, MdImage, MdDragIndicator, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useBanners } from '@/hooks/useAdminDashboard'
import { adminService } from '@/services/adminService'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/formatters'
import type { Banner, BannerRequest } from '@/types/admin.types'

const POSITION_OPTIONS = [
  { label: 'Hero (Main Slider)',    value: 'HERO' },
  { label: 'Secondary Banner',      value: 'SECONDARY' },
  { label: 'Promotional Strip',     value: 'PROMOTIONAL' },
  { label: 'Category Banner',       value: 'CATEGORY' },
]

const positionVariant = (p: string) => p === 'HERO' ? 'primary' : p === 'PROMOTIONAL' ? 'warning' : 'secondary'

export function BannerManager() {
  const qc                      = useQueryClient()
  const { data: banners = [], isLoading } = useBanners()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing]   = useState<Banner | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [saving, setSaving]     = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<BannerRequest>()

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'banners'] })

  const openCreate = () => { reset({ isActive: true, displayOrder: banners.length + 1 }); setEditing(null); setFormOpen(true) }
  const openEdit   = (b: Banner) => {
    reset({ title: b.title, subtitle: b.subtitle, imageUrl: b.imageUrl, linkUrl: b.linkUrl, position: b.position, isActive: b.isActive, displayOrder: b.displayOrder, startDate: b.startDate?.slice(0, 10), endDate: b.endDate?.slice(0, 10) })
    setEditing(b)
    setFormOpen(true)
  }

  const onSubmit = async (data: BannerRequest) => {
    setSaving(true)
    try {
      if (editing) await adminService.updateBanner(editing.id, data)
      else         await adminService.createBanner(data)
      invalidate()
      setFormOpen(false)
      toast.success('Banner saved.')
    } catch { toast.error('Save failed.') }
    finally  { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setSaving(true)
    try {
      await adminService.deleteBanner(deleteId)
      invalidate()
      setDeleteId(null)
      toast.success('Banner deleted.')
    } catch { toast.error('Delete failed.') }
    finally  { setSaving(false) }
  }

  const toggleActive = async (b: Banner) => {
    try {
      await adminService.updateBanner(b.id, { ...b, isActive: !b.isActive })
      invalidate()
      toast.success(`Banner ${b.isActive ? 'hidden' : 'activated'}.`)
    } catch { toast.error('Update failed.') }
  }

  if (isLoading) return <SectionLoader message="Loading banners…" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Banner Management</h1>
          <p className="text-sm text-secondary-500 mt-0.5">Manage homepage banners and promotional images</p>
        </div>
        <Button icon={<MdAdd size={18} />} onClick={openCreate}>Add Banner</Button>
      </div>

      {banners.length === 0 ? (
        <EmptyState icon={<MdImage size={36} />} title="No banners yet" description="Add your first homepage banner." action={{ label: 'Add Banner', onClick: openCreate }} />
      ) : (
        <div className="space-y-3">
          {[...banners].sort((a, b) => a.displayOrder - b.displayOrder).map((banner) => (
            <div key={banner.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
              <div className="flex items-center gap-4 p-4">
                {/* Drag handle */}
                <MdDragIndicator size={20} className="text-secondary-300 cursor-grab shrink-0" />

                {/* Preview */}
                <div className="w-24 h-14 rounded-xl bg-secondary-100 overflow-hidden shrink-0">
                  {banner.imageUrl ? (
                    <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-secondary-300">
                      <MdImage size={22} />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-secondary-900">{banner.title}</p>
                    <Badge variant={positionVariant(banner.position) as any} size="sm">{banner.position}</Badge>
                    <Badge variant={banner.isActive ? 'success' : 'secondary'} size="sm">{banner.isActive ? 'Active' : 'Hidden'}</Badge>
                  </div>
                  {banner.subtitle && <p className="text-xs text-secondary-500 mt-0.5 truncate">{banner.subtitle}</p>}
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-secondary-400">Order: #{banner.displayOrder}</span>
                    {banner.startDate && <span className="text-xs text-secondary-400">From: {formatDate(banner.startDate)}</span>}
                    {banner.endDate   && <span className="text-xs text-secondary-400">To: {formatDate(banner.endDate)}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="xs" variant="ghost" icon={banner.isActive ? <MdVisibilityOff size={14} /> : <MdVisibility size={14} />} onClick={() => toggleActive(banner)} />
                  <Button size="xs" variant="ghost" icon={<MdEdit size={14} />}   onClick={() => openEdit(banner)} />
                  <Button size="xs" variant="ghost" icon={<MdDelete size={14} />} onClick={() => setDeleteId(banner.id)} className="hover:text-danger-500" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Banner' : 'Add Banner'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSubmit(onSubmit)}>Save Banner</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Title" required {...register('title', { required: 'Title is required' })} error={errors.title?.message} />
            <Input label="Subtitle" {...register('subtitle')} />
          </div>
          <Input label="Image URL" required placeholder="https://…" {...register('imageUrl', { required: 'Image URL is required' })} error={errors.imageUrl?.message} hint="Use an S3 URL or external CDN link" />
          <Input label="Link URL (on click)" placeholder="https://…" {...register('linkUrl')} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Position" required options={POSITION_OPTIONS} {...register('position', { required: true })} placeholder="Select position…" />
            <Input label="Display Order" type="number" {...register('displayOrder', { valueAsNumber: true })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Start Date" type="date" {...register('startDate')} />
            <Input label="End Date"   type="date" {...register('endDate')} />
          </div>
          <label className="flex items-center gap-2 text-sm text-secondary-700 cursor-pointer">
            <input type="checkbox" {...register('isActive')} className="rounded text-primary-600" />
            Active (visible on homepage)
          </label>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Banner"
        description="This banner will be permanently removed from the platform."
        loading={saving}
      />
    </div>
  )
}