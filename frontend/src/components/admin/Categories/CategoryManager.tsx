import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdAdd, MdEdit, MdDelete, MdExpandMore, MdExpandLess, MdCategory } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Badge } from '@/components/ui/Badge'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAdminCategories } from '@/hooks/useAdminDashboard'
import { adminService } from '@/services/adminService'
import { categorySchema, type CategoryFormData } from '@/lib/validationSchemas'
import { useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import type { Category } from '@/types/product.types'

export function CategoryManager() {
  const qc                            = useQueryClient()
  const { data: categories = [], isLoading } = useAdminCategories()
  const [expanded, setExpanded]       = useState<Record<string, boolean>>({})
  const [modal, setModal]             = useState<{ type: 'cat' | 'sub'; parentId?: string; editing?: any } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string; type: 'cat' | 'sub' } | null>(null)
  const [saving, setSaving]           = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
  })

  const openCreate = (type: 'cat' | 'sub', parentId?: string) => {
    reset({ name: '', isActive: true })
    setModal({ type, parentId })
  }
  const openEdit = (item: any, type: 'cat' | 'sub', parentId?: string) => {
    reset({ name: item.name, description: item.description, isActive: item.isActive })
    setModal({ type, parentId, editing: item })
  }

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'categories'] })

  const onSubmit = async (data: CategoryFormData) => {
    setSaving(true)
    try {
      if (modal?.type === 'cat') {
        if (modal.editing) await adminService.updateCategory(modal.editing.id, data)
        else               await adminService.createCategory(data)
      } else if (modal?.parentId) {
        if (modal.editing) await adminService.updateSubCategory(modal.editing.id, data)
        else               await adminService.createSubCategory(modal.parentId, data)
      }
      invalidate()
      setModal(null)
      toast.success('Saved successfully.')
    } catch { toast.error('Save failed.') }
    finally  { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      if (deleteTarget.type === 'cat') await adminService.deleteCategory(deleteTarget.id)
      else                             await adminService.deleteSubCategory(deleteTarget.id)
      invalidate()
      setDeleteTarget(null)
      toast.success('Deleted successfully.')
    } catch { toast.error('Delete failed.') }
    finally  { setSaving(false) }
  }

  if (isLoading) return <SectionLoader message="Loading categories…" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Categories</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{categories.length} categories</p>
        </div>
        <Button icon={<MdAdd size={18} />} onClick={() => openCreate('cat')}>Add Category</Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={<MdCategory size={32} />} title="No categories yet" description="Create your first product category." action={{ label: 'Add Category', onClick: () => openCreate('cat') }} />
      ) : (
        <div className="space-y-3">
          {categories.map((cat: Category) => (
            <div key={cat.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <button onClick={() => setExpanded((e) => ({ ...e, [cat.id]: !e[cat.id] }))} className="text-secondary-400 hover:text-secondary-600">
                    {expanded[cat.id] ? <MdExpandLess size={20} /> : <MdExpandMore size={20} />}
                  </button>
                  <div className="w-9 h-9 rounded-xl bg-primary-50 flex items-center justify-center">
                    <MdCategory size={18} className="text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-secondary-900">{cat.name}</p>
                    <p className="text-xs text-secondary-500">{cat.subCategories?.length ?? 0} subcategories</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={cat.isActive ? 'success' : 'secondary'}>{cat.isActive ? 'Active' : 'Hidden'}</Badge>
                  <Button size="xs" variant="ghost" icon={<MdAdd size={14} />} onClick={() => openCreate('sub', cat.id)}>Sub</Button>
                  <Button size="xs" variant="ghost" icon={<MdEdit size={14} />} onClick={() => openEdit(cat, 'cat')} />
                  <Button size="xs" variant="ghost" icon={<MdDelete size={14} />} onClick={() => setDeleteTarget({ id: cat.id, name: cat.name, type: 'cat' })} />
                </div>
              </div>

              {expanded[cat.id] && cat.subCategories?.length > 0 && (
                <div className="border-t border-secondary-100 bg-secondary-50 px-5 py-3 space-y-2">
                  {cat.subCategories.map((sub: any) => (
                    <div key={sub.id} className="flex items-center justify-between py-2 pl-10">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-secondary-300" />
                        <span className="text-sm text-secondary-700">{sub.name}</span>
                        <Badge variant={sub.isActive ? 'success' : 'secondary'} size="sm">{sub.isActive ? 'Active' : 'Hidden'}</Badge>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="xs" variant="ghost" icon={<MdEdit size={12} />} onClick={() => openEdit(sub, 'sub', cat.id)} />
                        <Button size="xs" variant="ghost" icon={<MdDelete size={12} />} onClick={() => setDeleteTarget({ id: sub.id, name: sub.name, type: 'sub' })} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Form modal */}
      <Modal
        isOpen={!!modal}
        onClose={() => setModal(null)}
        title={modal?.editing ? `Edit ${modal?.type === 'cat' ? 'Category' : 'Subcategory'}` : `Add ${modal?.type === 'cat' ? 'Category' : 'Subcategory'}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
            <Button loading={saving} onClick={handleSubmit(onSubmit)}>Save</Button>
          </>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Name" required {...register('name')} error={errors.name?.message} />
          <Input label="Description" {...register('description')} />
          <label className="flex items-center gap-2 text-sm text-secondary-700 cursor-pointer">
            <input type="checkbox" {...register('isActive')} className="rounded text-primary-600" />
            Visible to customers
          </label>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete ${deleteTarget?.type === 'cat' ? 'Category' : 'Subcategory'}`}
        description={`Permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
        loading={saving}
      />
    </div>
  )
}