import React, { useState, useEffect } from 'react'
import { MdSearch, MdBlock, MdCheckCircle } from 'react-icons/md'
import { Input } from '@/components/ui/Input'
import { Table, type TableColumn } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { useAllCustomers } from '@/hooks/useAdminDashboard'
import { usePagination } from '@/hooks/usePagination'
import { useDebounce } from '@/hooks/useDebounce'
import { adminService } from '@/services/adminService'
import { useQueryClient } from '@tanstack/react-query'
import { formatDate } from '@/lib/formatters'
import toast from 'react-hot-toast'
import type { AuthUser } from '@/types/auth.types'

export default function AdminCustomersPage() {
  const qc = useQueryClient()
  const [search, setSearch]           = useState('')
  const [blockTarget, setBlockTarget] = useState<AuthUser | null>(null)
  const [reason, setReason]           = useState('')
  const [saving, setSaving]           = useState(false)
  const debouncedSearch               = useDebounce(search, 400)
  const { page, size, totalPages, totalElements, setMeta, goToPage } = usePagination(15)

  const { data, isLoading } = useAllCustomers({ search: debouncedSearch, page, size })

  useEffect(() => { if (data) setMeta(data.totalPages, data.totalElements) }, [data, setMeta])

  const handleToggleBlock = async () => {
    if (!blockTarget) return
    setSaving(true)
    try {
      if (blockTarget.status === 'BLOCKED') {
        await adminService.unblockCustomer(blockTarget.id)
        toast.success('Customer unblocked successfully.')
      } else {
        await adminService.blockCustomer(blockTarget.id, reason)
        toast.success('Customer blocked successfully.')
      }
      qc.invalidateQueries({ queryKey: ['admin', 'customers'] })
      setBlockTarget(null)
      setReason('')
    } catch {
      toast.error('Action failed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const columns: TableColumn<AuthUser>[] = [
    {
      key: 'name', header: 'Customer', width: '220px',
      render: (c) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-sm font-bold shrink-0">
            {c.fullName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-secondary-900">{c.fullName}</p>
            <p className="text-xs text-secondary-500">{c.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'verified', header: 'Email Verified',
      render: (c) => (
        <Badge variant={c.emailVerified ? 'success' : 'secondary'}>
          {c.emailVerified ? 'Verified' : 'Unverified'}
        </Badge>
      ),
    },
    {
      key: 'status', header: 'Account Status',
      render: (c) => (
        <Badge variant={c.status === 'ACTIVE' ? 'success' : c.status === 'BLOCKED' ? 'danger' : 'secondary'}>
          {c.status}
        </Badge>
      ),
    },
    {
      key: 'actions', header: '', align: 'right',
      render: (c) => (
        <Button
          size="xs"
          variant={c.status === 'BLOCKED' ? 'primary' : 'danger'}
          icon={c.status === 'BLOCKED' ? <MdCheckCircle size={13} /> : <MdBlock size={13} />}
          onClick={(e) => { e.stopPropagation(); setBlockTarget(c); setReason('') }}
        >
          {c.status === 'BLOCKED' ? 'Unblock' : 'Block'}
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-secondary-900">Customers</h1>
        <p className="text-sm text-secondary-500 mt-0.5">{totalElements} registered customers on the platform</p>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4">
        <Input
          placeholder="Search customers by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<MdSearch size={16} />}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card overflow-hidden">
        <Table
          columns={columns}
          data={data?.content ?? []}
          isLoading={isLoading}
          rowKey={(c) => c.id}
          emptyTitle="No customers found"
          emptyDescription="Try adjusting your search."
        />
        <div className="p-4 border-t border-secondary-100">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={size}
            onPageChange={goToPage}
          />
        </div>
      </div>

      {/* Block/Unblock confirm */}
      <ConfirmDialog
        isOpen={!!blockTarget}
        onClose={() => { setBlockTarget(null); setReason('') }}
        onConfirm={handleToggleBlock}
        title={blockTarget?.status === 'BLOCKED' ? 'Unblock Customer' : 'Block Customer'}
        description={
          blockTarget?.status === 'BLOCKED'
            ? `Restore platform access for ${blockTarget?.fullName}?`
            : `Revoke platform access for ${blockTarget?.fullName}? They will be unable to log in or place orders.`
        }
        variant={blockTarget?.status === 'BLOCKED' ? 'success' : 'danger'}
        confirmLabel={blockTarget?.status === 'BLOCKED' ? 'Unblock' : 'Block Customer'}
        loading={saving}
      >
        {blockTarget?.status !== 'BLOCKED' && (
          <Input
            label="Reason (optional)"
            placeholder="e.g., Fraudulent activity, policy violation…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        )}
      </ConfirmDialog>
    </div>
  )
}