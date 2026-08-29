import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from 'react-router-dom'
import { MdSave, MdArrowBack, MdAdd, MdDelete } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { ImageUploader } from './ImageUploader'
import { useCreateProduct, useUpdateProduct, useProduct } from '@/hooks/useProducts'
import { productSchema, type ProductFormData } from '@/lib/validationSchemas'
import { categoryService } from '@/services/categoryService'
import { useQuery } from '@tanstack/react-query'
import type { Category } from '@/types/product.types'

export function ProductForm() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const isEditing = !!id

  const { data: existing } = useProduct(id ?? '')
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => { const { data } = await categoryService.getAllCategories(); return data.data },
  })

  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()

  const [selectedCategory, setSelectedCategory] = useState<number | ''>('')
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }])
  const [uploadedImages, setUploadedImages] = useState<string[]>([])

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { deliveryCharge: 0, estimatedDeliveryDays: 5 },
  })

  useEffect(() => {
    if (existing && isEditing) {
      reset({
        title: existing.title, description: existing.description, brand: existing.brand,
        sku: existing.sku, price: existing.price, discountedPrice: existing.discountedPrice ?? undefined,
        stock: existing.stock, categoryId: existing.categoryId, subCategoryId: existing.subCategoryId,
        deliveryCharge: existing.deliveryCharge, estimatedDeliveryDays: existing.estimatedDeliveryDays,
      })
      setSelectedCategory(existing.categoryId)
      if (existing.specifications) setSpecs(Object.entries(existing.specifications).map(([key, value]) => ({ key, value })))
      setUploadedImages(existing.images.map((i) => i.imageUrl))
    }
  }, [existing, isEditing, reset])

  const categories: Category[] = categoriesData ?? []
  console.log('📦 Categories loaded:', categories) // Debug log
  const subCategories = categories.find((c) => c.id === selectedCategory)?.subCategories ?? []

  const addSpec    = () => setSpecs((s) => [...s, { key: '', value: '' }])
  const removeSpec = (i: number) => setSpecs((s) => s.filter((_, idx) => idx !== i))
  const updateSpec = (i: number, field: 'key' | 'value', val: string) =>
    setSpecs((s) => s.map((sp, idx) => (idx === i ? { ...sp, [field]: val } : sp)))

  const onSubmit = (data: ProductFormData) => {
    const specifications = Object.fromEntries(specs.filter((s) => s.key).map((s) => [s.key, s.value]))
    
    // Map frontend fields to backend expectations
    const payload = {
      name: data.title,  // Backend expects 'name', not 'title'
      description: data.description,
      brand: data.brand,
      sku: data.sku,
      price: data.price,
      discountPrice: data.discountedPrice ?? undefined,  // Backend expects 'discountPrice'
      stockQuantity: data.stock,  // Backend expects 'stockQuantity'
      subCategoryId: data.categoryId,  // Using categoryId as subCategoryId for now
      specifications,
      deliveryCharge: data.deliveryCharge,
      estimatedDeliveryDays: data.estimatedDeliveryDays,
    }
    
    const opts = { onSuccess: () => navigate('/seller/products') }
    if (isEditing) updateMutation.mutate({ id: id!, data: payload as any }, opts)
    else createMutation.mutate(payload as any, opts)
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" icon={<MdArrowBack size={16} />} onClick={() => navigate(-1)}>Back</Button>
        <div>
          <h1 className="text-xl font-bold text-secondary-900">{isEditing ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{isEditing ? 'Update product information' : 'Fill in the details to list your product'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Basic info */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-secondary-900 pb-2 border-b border-secondary-100">Basic Information</h2>
          <Input label="Product Title" required {...register('title')} error={errors.title?.message} placeholder="e.g., Men's Slim Fit Casual Shirt" />
          <Textarea label="Description" required {...register('description')} error={errors.description?.message} placeholder="Describe the product in detail…" className="min-h-[120px]" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Brand" required {...register('brand')} error={errors.brand?.message} />
            <Input label="SKU" required {...register('sku')} error={errors.sku?.message} hint="Unique product identifier" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category" required
              options={categories.map((c) => ({ label: c.name, value: String(c.id) }))}
              value={String(selectedCategory)}
              onChange={(e) => { 
                const val = e.target.value ? Number(e.target.value) : '';
                setSelectedCategory(val); 
                setValue('categoryId', val as any);
              }}
              error={errors.categoryId?.message}
              placeholder="Select category…"
            />
            {subCategories.length > 0 && (
              <Select
                label="Subcategory"
                options={subCategories.map((s) => ({ label: s.name, value: String(s.id) }))}
                {...register('subCategoryId')}
                placeholder="Select subcategory…"
              />
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-secondary-900 pb-2 border-b border-secondary-100">Pricing & Inventory</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="MRP (₹)" type="number" required {...register('price', { valueAsNumber: true })} error={errors.price?.message} />
            <Input label="Selling Price (₹)" type="number" {...register('discountedPrice', { valueAsNumber: true })} error={errors.discountedPrice?.message} hint="Leave blank if no discount" />
            <Input label="Stock Quantity" type="number" required {...register('stock', { valueAsNumber: true })} error={errors.stock?.message} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Delivery Charge (₹)" type="number" {...register('deliveryCharge', { valueAsNumber: true })} hint="0 for free delivery" />
            <Input label="Estimated Delivery (days)" type="number" {...register('estimatedDeliveryDays', { valueAsNumber: true })} />
          </div>
        </div>

        {/* Specifications */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-secondary-100">
            <h2 className="text-sm font-semibold text-secondary-900">Specifications</h2>
            <Button type="button" size="xs" variant="outline" icon={<MdAdd size={14} />} onClick={addSpec}>Add</Button>
          </div>
          {specs.map((sp, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input value={sp.key}   onChange={(e) => updateSpec(i, 'key', e.target.value)}   placeholder="e.g., Material"      className="flex-1 h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400" />
              <input value={sp.value} onChange={(e) => updateSpec(i, 'value', e.target.value)} placeholder="e.g., 100% Cotton"   className="flex-1 h-9 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400" />
              <button type="button" onClick={() => removeSpec(i)} className="p-2 text-secondary-400 hover:text-danger-500 transition-colors"><MdDelete size={16} /></button>
            </div>
          ))}
        </div>

        {/* Images */}
        <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
          <h2 className="text-sm font-semibold text-secondary-900 pb-2 border-b border-secondary-100 mb-4">Product Images</h2>
          <ImageUploader productId={id} existingImages={uploadedImages} onChange={setUploadedImages} />
        </div>

        {/* Submit */}
        <div className="flex gap-3 justify-end pb-8">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" loading={isSaving} icon={<MdSave size={18} />}>
            {isEditing ? 'Save Changes' : 'Publish Product'}
          </Button>
        </div>
      </form>
    </div>
  )
}