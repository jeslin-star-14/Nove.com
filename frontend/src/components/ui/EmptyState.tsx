import React from 'react'
import { clsx } from 'clsx'
import { MdInbox } from 'react-icons/md'
import { Button } from './Button'

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={clsx('flex flex-col items-center justify-center py-16 px-4 text-center', className)}>
      <div className="w-16 h-16 rounded-2xl bg-secondary-100 flex items-center justify-center mb-4">
        {icon ?? <MdInbox size={32} className="text-secondary-400" />}
      </div>
      <h3 className="text-base font-semibold text-secondary-800">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-secondary-500 max-w-xs">{description}</p>}
      {action && (
        <Button size="sm" className="mt-5" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}