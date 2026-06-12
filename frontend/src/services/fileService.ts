import { uploadClient } from '@/lib/axios'
import type { ApiResponse } from '@/types/api.types'

export interface UploadResponse {
  url: string
  key: string
  fileName: string
  fileSize: number
  mimeType: string
}

export const fileService = {
  uploadImage: (file: File, folder?: string) => {
    const formData = new FormData()
    formData.append('file', file)
    if (folder) formData.append('folder', folder)
    return uploadClient.post<ApiResponse<UploadResponse>>('/files/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  uploadDocument: (file: File, type: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    return uploadClient.post<ApiResponse<UploadResponse>>('/files/upload/document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  deleteFile: (key: string) =>
    uploadClient.delete<ApiResponse>('/files/delete', { data: { key } }),
}