import React, { useState } from 'react'
import { MdCloudUpload, MdDelete, MdStar, MdDragIndicator } from 'react-icons/md'
import { useDropzone } from 'react-dropzone'
import { clsx } from 'clsx'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { productService } from '@/services/productService'
import toast from 'react-hot-toast'
import { MAX_PRODUCT_IMAGES } from '@/lib/constants'

interface ImageUploaderProps {
  productId?: string
  existingImages?: string[]
  onChange?: (urls: string[]) => void
}

interface PreviewImage {
  url: string
  file?: File
  uploading?: boolean
  isPrimary?: boolean
}

export function ImageUploader({ productId, existingImages = [], onChange }: ImageUploaderProps) {
  const [images, setImages] = useState<PreviewImage[]>(
    existingImages.map((url, i) => ({ url, isPrimary: i === 0 })),
  )

  const canUploadMore = images.length < MAX_PRODUCT_IMAGES

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxFiles: MAX_PRODUCT_IMAGES - images.length,
    maxSize: 5 * 1024 * 1024,
    disabled: !canUploadMore,
    onDrop: async (files) => {
      const toAdd = files.slice(0, MAX_PRODUCT_IMAGES - images.length)

      // Optimistic local preview
      const previews: PreviewImage[] = toAdd.map((f) => ({
        url: URL.createObjectURL(f),
        file: f,
        uploading: true,
        isPrimary: images.length === 0,
      }))
      const updated = [...images, ...previews]
      setImages(updated)
      onChange?.(updated.map((i) => i.url))

      // Upload each file
      for (let i = 0; i < toAdd.length; i++) {
        const file = toAdd[i]
        const formData = new FormData()
        formData.append('files', file)

        try {
          if (productId) {
            await productService.uploadProductImages(productId, formData)
          }
          setImages((prev) =>
            prev.map((img) => (img.file === file ? { ...img, uploading: false } : img)),
          )
        } catch {
          toast.error(`Failed to upload ${file.name}`)
          setImages((prev) => prev.filter((img) => img.file !== file))
        }
      }
    },
  })

  const remove = (url: string) => {
    const next = images.filter((i) => i.url !== url)
    if (next.length > 0 && !next.some((i) => i.isPrimary)) next[0].isPrimary = true
    setImages(next)
    onChange?.(next.map((i) => i.url))
  }

  const setPrimary = (url: string) => {
    const next = images.map((i) => ({ ...i, isPrimary: i.url === url }))
    setImages(next)
    onChange?.(next.map((i) => i.url))
  }

  return (
    <div className="space-y-4">
      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map((img, i) => (
            <div key={img.url} className={clsx('relative group aspect-square rounded-xl overflow-hidden bg-secondary-100 border-2 transition-all', img.isPrimary ? 'border-primary-500' : 'border-transparent')}>
              <img src={img.url} alt={`Product ${i + 1}`} className="w-full h-full object-cover" />

              {img.uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <Spinner size="sm" color="border-t-white" />
                </div>
              )}

              {!img.uploading && (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 gap-1">
                  {!img.isPrimary && (
                    <button onClick={() => setPrimary(img.url)} className="w-6 h-6 rounded-full bg-white flex items-center justify-center" title="Set as primary">
                      <MdStar size={14} className="text-accent-500" />
                    </button>
                  )}
                  <button onClick={() => remove(img.url)} className="w-6 h-6 rounded-full bg-white flex items-center justify-center" title="Remove">
                    <MdDelete size={14} className="text-danger-500" />
                  </button>
                </div>
              )}

              {img.isPrimary && (
                <div className="absolute top-1 left-1 bg-primary-600 text-white text-2xs px-1.5 py-0.5 rounded-full font-medium">
                  Main
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      {canUploadMore && (
        <div
          {...getRootProps()}
          className={clsx(
            'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
            isDragActive ? 'border-primary-400 bg-primary-50' : 'border-secondary-200 hover:border-primary-300 hover:bg-secondary-50',
          )}
        >
          <input {...getInputProps()} />
          <MdCloudUpload size={28} className={clsx('mx-auto mb-2', isDragActive ? 'text-primary-500' : 'text-secondary-400')} />
          <p className="text-sm text-secondary-600">
            <span className="font-medium text-primary-600">Click to upload</span> or drag & drop
          </p>
          <p className="text-xs text-secondary-400 mt-1">
            JPG, PNG, WebP · Max 5MB · {images.length}/{MAX_PRODUCT_IMAGES} uploaded
          </p>
        </div>
      )}

      {!canUploadMore && (
        <p className="text-xs text-secondary-500 text-center">Maximum {MAX_PRODUCT_IMAGES} images uploaded. Remove an image to upload another.</p>
      )}
    </div>
  )
}