import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { clsx } from 'clsx'
import { MdCloudUpload, MdClose, MdInsertDriveFile } from 'react-icons/md'
import { formatFileSize } from '@/lib/formatters'

interface FileUploadProps {
  accept?: Record<string, string[]>
  maxFiles?: number
  maxSize?: number        // bytes
  onFiles: (files: File[]) => void
  label?: string
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
}

export function FileUpload({
  accept, maxFiles = 1, maxSize = 10 * 1024 * 1024,
  onFiles, label, hint, error, disabled, className,
}: FileUploadProps) {
  const onDrop = useCallback((accepted: File[]) => onFiles(accepted), [onFiles])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop, accept, maxFiles, maxSize, disabled,
  })

  return (
    <div className="w-full">
      {label && <p className="text-sm font-medium text-secondary-700 mb-1.5">{label}</p>}
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-150',
          'focus-within:outline-none focus-within:ring-2 focus-within:ring-primary-500',
          isDragActive && !isDragReject && 'border-primary-400 bg-primary-50',
          isDragReject && 'border-danger-400 bg-danger-50',
          !isDragActive && !isDragReject && 'border-secondary-200 hover:border-primary-300 hover:bg-primary-50/40',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-danger-300',
          className,
        )}
      >
        <input {...getInputProps()} />
        <MdCloudUpload size={32} className={clsx('mx-auto mb-2', isDragActive ? 'text-primary-500' : 'text-secondary-400')} />
        <p className="text-sm font-medium text-secondary-700">
          {isDragActive ? 'Drop files here…' : 'Drag & drop files here'}
        </p>
        <p className="mt-1 text-xs text-secondary-500">
          or <span className="text-primary-600 font-medium">browse to upload</span>
        </p>
        {hint && <p className="mt-2 text-xs text-secondary-400">{hint}</p>}
      </div>
      {error && <p className="mt-1.5 text-xs text-danger-600">⚠ {error}</p>}
    </div>
  )
}

// ─── Uploaded file pill ───────────────────────────────────────────────────────
export function UploadedFilePill({
  name, size, onRemove,
}: { name: string; size: number; onRemove?: () => void }) {
  return (
    <div className="flex items-center gap-2 p-2.5 bg-secondary-50 border border-secondary-200 rounded-lg">
      <MdInsertDriveFile size={18} className="text-primary-500 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-secondary-800 truncate">{name}</p>
        <p className="text-2xs text-secondary-500">{formatFileSize(size)}</p>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="p-0.5 rounded text-secondary-400 hover:text-danger-500 transition-colors"
        >
          <MdClose size={14} />
        </button>
      )}
    </div>
  )
}