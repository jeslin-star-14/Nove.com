import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { fileService } from '@/services/fileService'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_DOC_TYPES   = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_IMAGE_MB         = 5
const MAX_DOC_MB           = 10

export interface UploadedFile {
  url: string
  key: string
  fileName: string
  fileSize: number
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)

  const validateImage = useCallback((file: File): boolean => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('Only JPG, PNG, and WebP images are allowed.')
      return false
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${MAX_IMAGE_MB}MB.`)
      return false
    }
    return true
  }, [])

  const validateDocument = useCallback((file: File): boolean => {
    if (!ALLOWED_DOC_TYPES.includes(file.type)) {
      toast.error('Only PDF, JPG, and PNG documents are allowed.')
      return false
    }
    if (file.size > MAX_DOC_MB * 1024 * 1024) {
      toast.error(`Document must be smaller than ${MAX_DOC_MB}MB.`)
      return false
    }
    return true
  }, [])

  const uploadImage = useCallback(
    async (file: File, folder?: string): Promise<UploadedFile | null> => {
      if (!validateImage(file)) return null
      setUploading(true)
      setProgress(0)
      try {
        const { data } = await fileService.uploadImage(file, folder)
        setProgress(100)
        return data.data
      } catch (err: any) {
        toast.error(err?.response?.data?.message ?? 'Upload failed.')
        return null
      } finally {
        setUploading(false)
        setProgress(0)
      }
    },
    [validateImage],
  )

  const uploadDocument = useCallback(
    async (file: File, type: string): Promise<UploadedFile | null> => {
      if (!validateDocument(file)) return null
      setUploading(true)
      try {
        const { data } = await fileService.uploadDocument(file, type)
        return data.data
      } catch (err: any) {
        toast.error(err?.response?.data?.message ?? 'Upload failed.')
        return null
      } finally {
        setUploading(false)
      }
    },
    [validateDocument],
  )

  const uploadMultipleImages = useCallback(
    async (files: File[], folder?: string): Promise<UploadedFile[]> => {
      const results: UploadedFile[] = []
      for (const file of files) {
        const result = await uploadImage(file, folder)
        if (result) results.push(result)
      }
      return results
    },
    [uploadImage],
  )

  return {
    uploading,
    progress,
    uploadImage,
    uploadDocument,
    uploadMultipleImages,
    validateImage,
    validateDocument,
  }
}