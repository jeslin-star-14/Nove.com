import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  MdAssessment, MdFileDownload, MdBarChart, MdPeople,
  MdStorefront, MdShoppingCart, MdCardMembership, MdBlock,
} from 'react-icons/md'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { SectionLoader } from '@/components/ui/Spinner'
import { adminService } from '@/services/adminService'
import toast from 'react-hot-toast'
import { useAdminDashboardStats } from '@/hooks/useAdminDashboard'
import { formatCurrency, formatNumber } from '@/lib/formatters'
import type { ReportRequest } from '@/types/admin.types'

const REPORT_TYPES = [
  { label: 'Platform Revenue',       value: 'PLATFORM_REVENUE',  icon: MdBarChart,       desc: 'Total earnings, commission breakdown, and trends' },
  { label: 'Seller Revenue',         value: 'SELLER_REVENUE',    icon: MdStorefront,     desc: 'Per-seller sales and performance analysis' },
  { label: 'Product Sales',          value: 'PRODUCT_SALES',     icon: MdShoppingCart,   desc: 'Best-sellers, category performance, and stock data' },
  { label: 'Customer Growth',        value: 'CUSTOMER_GROWTH',   icon: MdPeople,         desc: 'Registration trends and customer activity' },
  { label: 'Subscription Report',    value: 'SUBSCRIPTION',      icon: MdCardMembership, desc: 'Subscription revenue, renewals, and expirations' },
  { label: 'Blocked Sellers Stats',  value: 'BLOCKED_SELLERS',   icon: MdBlock,          desc: 'History of blocks, suspensions, and reactivations' },
]

const FORMAT_OPTIONS = [
  { label: 'PDF Document',     value: 'PDF'   },
  { label: 'CSV Spreadsheet',  value: 'CSV'   },
  { label: 'Excel Workbook',   value: 'EXCEL' },
]

export function ReportGenerator() {
  const { data: stats, isLoading } = useAdminDashboardStats()
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [generating, setGenerating]     = useState(false)
  const { register, handleSubmit, watch } = useForm<ReportRequest>({
    defaultValues: { format: 'PDF' },
  })

  const today     = new Date().toISOString().slice(0, 10)
  const monthAgo  = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)

  const onGenerate = async (data: ReportRequest) => {
    if (!selectedType) { toast.error('Select a report type.'); return }
    setGenerating(true)
    try {
      const blob = await adminService.generateReport({ ...data, reportType: selectedType as any })
      const url  = URL.createObjectURL(new Blob([blob.data]))
      const a    = document.createElement('a')
      a.href     = url
      a.download = `fashionhub-${selectedType.toLowerCase()}-report.${data.format.toLowerCase()}`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report downloaded successfully.')
    } catch { toast.error('Failed to generate report.') }
    finally  { setGenerating(false) }
  }

  if (isLoading) return <SectionLoader message="Loading reports…" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-secondary-900">Reports & Analytics</h1>
        <p className="text-sm text-secondary-500 mt-0.5">Generate and download platform reports for any date range</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Platform Revenue', value: formatCurrency(stats?.totalRevenue ?? 0), icon: MdBarChart, color: 'text-primary-600 bg-primary-50' },
          { label: 'Total Orders',     value: formatNumber(stats?.totalOrders ?? 0),    icon: MdShoppingCart, color: 'text-blue-600 bg-blue-50' },
          { label: 'Active Sellers',   value: formatNumber(stats?.activeSellers ?? 0),  icon: MdStorefront,   color: 'text-green-600 bg-green-50' },
          { label: 'Total Customers',  value: formatNumber(stats?.totalCustomers ?? 0), icon: MdPeople,       color: 'text-violet-600 bg-violet-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon size={20} />
            </div>
            <div>
              <p className="text-lg font-bold text-secondary-900">{value}</p>
              <p className="text-xs text-secondary-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Report builder */}
      <div className="bg-white rounded-2xl border border-secondary-200 shadow-card p-6">
        <h2 className="text-base font-semibold text-secondary-900 mb-5">Generate Report</h2>

        {/* Report type selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
          {REPORT_TYPES.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setSelectedType(value)}
              className={`text-left p-4 rounded-xl border-2 transition-all ${
                selectedType === value
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-secondary-200 hover:border-secondary-300 hover:bg-secondary-50'
              }`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${selectedType === value ? 'bg-primary-100' : 'bg-secondary-100'}`}>
                <Icon size={18} className={selectedType === value ? 'text-primary-600' : 'text-secondary-500'} />
              </div>
              <p className={`text-sm font-semibold ${selectedType === value ? 'text-primary-700' : 'text-secondary-900'}`}>{label}</p>
              <p className="text-xs text-secondary-500 mt-0.5">{desc}</p>
            </button>
          ))}
        </div>

        {/* Date range + format */}
        <form onSubmit={handleSubmit(onGenerate)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1.5">Start Date</label>
              <input type="date" defaultValue={monthAgo} {...register('startDate', { required: true })}
                className="w-full h-10 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-1.5">End Date</label>
              <input type="date" defaultValue={today} {...register('endDate', { required: true })}
                className="w-full h-10 px-3 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </div>
            <Select label="Export Format" options={FORMAT_OPTIONS} {...register('format')} />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              icon={<MdFileDownload size={18} />}
              loading={generating}
              disabled={!selectedType}
            >
              {generating ? 'Generating…' : 'Download Report'}
            </Button>
            {!selectedType && (
              <p className="text-sm text-secondary-400">Select a report type above to continue.</p>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}