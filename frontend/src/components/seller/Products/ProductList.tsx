import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdAdd, MdSearch, MdEdit, MdDelete, MdVisibility, MdVisibilityOff } from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { Table, type TableColumn } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { StarRating } from '@/components/ui/StarRating'
import { useSellerProducts, useDeleteProduct, useToggleProductStatus } from '@/hooks/useProducts'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatDate, calculateDiscountPercent } from '@/lib/formatters'
import type { Product, ProductStatus } from '@/types/product.types'

const STATUS_OPTS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
  { label: 'Out of Stock', value: 'OUT_OF_STOCK' },
]

export function ProductList() {
  const navigate = useNavigate()
  const [search, setSearch]       = useState('')
  const [statusFilter, setStatus] = useState('')
  const [deleteId, setDeleteId]   = useState<string | null>(null)
  const debouncedSearch           = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(12)

  const { data, isLoading } = useSellerProducts({
    search: debouncedSearch,
    status: statusFilter ? (statusFilter as ProductStatus) : undefined,
    page,
    size_per_page: Number(size),
  })
  const deleteMutation      = useDeleteProduct()
  const toggleMutation      = useToggleProductStatus()

  React.useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  const columns: TableColumn<Product>[] = [
    {
      key: 'product', header: 'Product', width: '280px',
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
            {p.images?.[0] ? <img src={p.images[0].imageUrl} alt={p.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-secondary-900 truncate max-w-[180px]">{p.title}</p>
            <p className="text-xs text-secondary-500">{p.brand} · SKU: {p.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price', header: 'Price',
      render: (p) => (
        <div>
          <p className="text-sm font-semibold text-secondary-900">{formatCurrency(p.discountedPrice ?? p.price)}</p>
          {p.discountedPrice && <p className="text-xs text-secondary-400 line-through">{formatCurrency(p.price)}</p>}
          {p.discountedPrice && <p className="text-xs text-success-600 font-medium">{calculateDiscountPercent(p.price, p.discountedPrice)}% off</p>}
        </div>
      ),
    },
    { key: 'stock',    header: 'Stock',  align: 'center', render: (p) => <span className={`text-sm font-medium ${p.stock === 0 ? 'text-danger-600' : p.stock < 10 ? 'text-amber-600' : 'text-secondary-900'}`}>{p.stock}</span> },
    { key: 'category', header: 'Category', render: (p) => <span className="text-sm text-secondary-600">{p.categoryName}</span> },
    { key: 'rating',   header: 'Rating',   render: (p) => <div className="flex items-center gap-1.5"><StarRating value={p.averageRating} size={14} /><span className="text-xs text-secondary-500">({p.totalReviews})</span></div> },
    {
      key: 'status', header: 'Status',
      render: (p) => (
        <Badge variant={p.status === 'ACTIVE' ? 'success' : p.status === 'OUT_OF_STOCK' ? 'warning' : 'secondary'}>
          {p.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'actions', header: '', align: 'right',
      render: (p) => (
        <div className="flex items-center gap-1 justify-end">
          <Button size="xs" variant="ghost" icon={<MdEdit size={14} />} onClick={(e) => { e.stopPropagation(); navigate(`/seller/products/${p.id}/edit`) }} />
          <Button
            size="xs" variant="ghost"
            icon={p.status === 'ACTIVE' ? <MdVisibilityOff size={14} /> : <MdVisibility size={14} />}
            onClick={(e) => { e.stopPropagation(); toggleMutation.mutate({ id: p.id, active: p.status !== 'ACTIVE' }) }}
          />
          <Button size="xs" variant="ghost" icon={<MdDelete size={14} />} className="hover:text-danger-500" onClick={(e) => { e.stopPropagation(); setDeleteId(p.id) }} />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-secondary-900">Products</h1>
          <p className="text-sm text-secondary-500 mt-0.5">{totalElements} products in your store</p>
        </div>
        <Button icon={<MdAdd size={18} />} onClick={() => navigate('/seller/products/new')}>Add Product</Button>
      </div>

      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <Input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} leftIcon={<MdSearch size={16} />} />
        </div>
        <div className="w-44">
          <Select options={STATUS_OPTS} value={statusFilter} onChange={(e) => setStatus(e.target.value)} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <Table columns={columns} data={data?.content ?? []} isLoading={isLoading} rowKey={(p) => p.id}
          onRowClick={(p) => navigate(`/seller/products/${p.id}/edit`)}
          emptyTitle="No products yet" emptyDescription="Add your first product to start selling."
        />
        <div className="p-4 border-t border-secondary-100">
          <Pagination currentPage={page} totalPages={totalPages} totalElements={totalElements} pageSize={size} onPageChange={goToPage} />
        </div>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId!, { onSuccess: () => setDeleteId(null) })}
        title="Delete Product"
        description="This will permanently delete the product and remove it from all customer views."
        loading={deleteMutation.isPending}
      />
    </div>
  )
}