import React from 'react'
import { clsx } from 'clsx'
import { Spinner } from './Spinner'
import { EmptyState } from './EmptyState'

export interface TableColumn<T> {
  key: string
  header: string
  width?: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render: (row: T, index: number) => React.ReactNode
}

interface TableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  className?: string
}

export function Table<T>({
  columns, data, isLoading, emptyTitle = 'No records found',
  emptyDescription, rowKey, onRowClick, className,
}: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!data.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <div className={clsx('w-full overflow-x-auto rounded-xl border border-secondary-200', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-secondary-50 border-b border-secondary-200">
            {columns.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width }}
                className={clsx(
                  'px-4 py-3 font-semibold text-secondary-600 whitespace-nowrap',
                  col.align === 'center' ? 'text-center'
                    : col.align === 'right' ? 'text-right'
                    : 'text-left',
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-secondary-100">
          {data.map((row, rowIdx) => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={clsx(
                'bg-white transition-colors',
                onRowClick && 'cursor-pointer hover:bg-secondary-50',
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={clsx(
                    'px-4 py-3.5 text-secondary-800',
                    col.align === 'center' ? 'text-center'
                      : col.align === 'right' ? 'text-right'
                      : 'text-left',
                  )}
                >
                  {col.render(row, rowIdx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}