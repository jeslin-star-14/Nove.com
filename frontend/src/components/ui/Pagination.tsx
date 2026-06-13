import React from 'react'
import { clsx } from 'clsx'
import { MdChevronLeft, MdChevronRight, MdFirstPage, MdLastPage } from 'react-icons/md'

interface PaginationProps {
  currentPage: number         // 0-indexed
  totalPages: number
  totalElements: number
  pageSize: number
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({
  currentPage, totalPages, totalElements, pageSize, onPageChange, className,
}: PaginationProps) {
  if (totalPages <= 1) return null

  const from   = currentPage * pageSize + 1
  const to     = Math.min((currentPage + 1) * pageSize, totalElements)
  const pages  = buildPageList(currentPage, totalPages)

  return (
    <div className={clsx('flex flex-col sm:flex-row items-center justify-between gap-3 mt-6', className)}>
      <p className="text-sm text-secondary-500">
        Showing <span className="font-semibold text-secondary-700">{from}–{to}</span> of{' '}
        <span className="font-semibold text-secondary-700">{totalElements}</span> results
      </p>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <PageBtn
          onClick={() => onPageChange(0)}
          disabled={currentPage === 0}
          aria-label="First page"
        >
          <MdFirstPage size={18} />
        </PageBtn>
        <PageBtn
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          aria-label="Previous page"
        >
          <MdChevronLeft size={18} />
        </PageBtn>

        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`ellipsis-${i}`} className="px-2 text-secondary-400">…</span>
          ) : (
            <PageBtn
              key={p}
              active={p === currentPage}
              onClick={() => onPageChange(p as number)}
              aria-current={p === currentPage ? 'page' : undefined}
            >
              {(p as number) + 1}
            </PageBtn>
          ),
        )}

        <PageBtn
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
          aria-label="Next page"
        >
          <MdChevronRight size={18} />
        </PageBtn>
        <PageBtn
          onClick={() => onPageChange(totalPages - 1)}
          disabled={currentPage >= totalPages - 1}
          aria-label="Last page"
        >
          <MdLastPage size={18} />
        </PageBtn>
      </nav>
    </div>
  )
}

function PageBtn({
  children, active, disabled, onClick, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium transition-colors',
        active
          ? 'bg-primary-600 text-white shadow-sm'
          : 'text-secondary-600 hover:bg-secondary-100',
        disabled && 'opacity-40 cursor-not-allowed pointer-events-none',
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

function buildPageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i)
  if (current < 4) return [0, 1, 2, 3, 4, '…', total - 1]
  if (current > total - 5) return [0, '…', total - 5, total - 4, total - 3, total - 2, total - 1]
  return [0, '…', current - 1, current, current + 1, '…', total - 1]
}