import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdRateReview, MdEdit, MdDelete, MdPhotoCamera, MdClose } from 'react-icons/md'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { StarRating } from '@/components/ui/StarRating'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { SectionLoader } from '@/components/ui/Spinner'
import { EmptyState } from '@/components/ui/EmptyState'
import { reviewSchema, type ReviewFormData } from '@/lib/validationSchemas'
import { reviewService } from '@/services/reviewService'
import { useFileUpload } from '@/hooks/useFileUpload'
import { formatDate } from '@/lib/formatters'
import toast from 'react-hot-toast'
import type { Review } from '@/types/review.types'

// ─── Standalone review submission form (used on product detail page) ────────
interface ReviewSubmitFormProps {
  productId: string
  orderId: string
  onSuccess?: () => void
}

export function ReviewSubmitForm({ productId, orderId, onSuccess }: ReviewSubmitFormProps) {
  const { uploadImage, uploading } = useFileUpload()
  const [images, setImages]        = useState<string[]>([])
  const qc = useQueryClient()

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0 },
  })

  const submitMutation = useMutation({
    mutationFn: (data: ReviewFormData) => reviewService.submitReview({ ...data, productId, orderId, images }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['product', productId, 'reviews'] })
      reset(); setImages([])
      toast.success('Review submitted. Thank you for your feedback!')
      onSuccess?.()
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to submit review.'),
  })

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    for (const file of files.slice(0, 4 - images.length)) {
      const result = await uploadImage(file, 'review-images')
      if (result) setImages((prev) => [...prev, result.url])
    }
  }

  return (
    <div id="review" className="bg-white rounded-2xl border border-secondary-200 shadow-card p-5">
      <h3 className="text-sm font-semibold text-secondary-900 mb-4 flex items-center gap-2">
        <MdRateReview size={18} className="text-primary-600" /> Write a Review
      </h3>
      <form className="space-y-4" onSubmit={handleSubmit((d) => submitMutation.mutate(d))}>
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1.5">Your Rating</label>
          <StarRating value={watch('rating')} size={28} readOnly={false} onChange={(v) => setValue('rating', v)} />
          {errors.rating && <p className="mt-1.5 text-xs text-danger-600">{errors.rating.message}</p>}
        </div>
        <Input label="Review Title (optional)" {...register('title')} placeholder="Summarize your experience" />
        <Textarea label="Your Review" required {...register('comment')} error={errors.comment?.message} placeholder="Tell others about the fit, quality, and overall experience…" className="min-h-[100px]" />

        {/* Image upload */}
        <div>
          <label className="block text-sm font-medium text-secondary-700 mb-1.5">Add Photos (optional)</label>
          <div className="flex gap-2 flex-wrap">
            {images.map((url, i) => (
              <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden bg-secondary-100">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setImages((p) => p.filter((_, idx) => idx !== i))} className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/60 flex items-center justify-center">
                  <MdClose size={10} className="text-white" />
                </button>
              </div>
            ))}
            {images.length < 4 && (
              <label className="w-16 h-16 rounded-lg border-2 border-dashed border-secondary-300 flex items-center justify-center cursor-pointer hover:border-primary-400 transition-colors">
                <MdPhotoCamera size={20} className="text-secondary-400" />
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            )}
          </div>
        </div>

        <Button type="submit" loading={submitMutation.isPending}>Submit Review</Button>
      </form>
    </div>
  )
}

// ─── Customer's own reviews list (My Reviews page) ────────────────────────────
export function MyReviewsList() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: async () => { const { data } = await reviewService.getMyReviews(); return data.data },
  })

  const [editing, setEditing]   = useState<Review | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { register, handleSubmit, reset, watch, setValue } = useForm<ReviewFormData>({ resolver: zodResolver(reviewSchema) })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ReviewFormData> }) => reviewService.updateReview(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-reviews'] }); setEditing(null); toast.success('Review updated.') },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewService.deleteReview(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['my-reviews'] }); setDeleteId(null); toast.success('Review deleted.') },
  })

  const openEdit = (r: Review) => { reset({ rating: r.rating, title: r.title, comment: r.comment }); setEditing(r) }

  if (isLoading) return <SectionLoader message="Loading reviews…" />

  if (!data?.content?.length) {
    return <EmptyState icon={<MdRateReview size={32} />} title="No reviews yet" description="Reviews you submit will appear here." />
  }

  return (
    <div className="space-y-3">
      {data.content.map((review) => (
        <div key={review.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-secondary-100 shrink-0 overflow-hidden">
              {review.productImageUrl ? <img src={review.productImageUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">👗</div>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-secondary-900">{review.productTitle}</p>
              <div className="flex items-center gap-2 mt-1">
                <StarRating value={review.rating} size={14} />
                <span className="text-xs text-secondary-400">{formatDate(review.createdAt)}</span>
              </div>
              {review.title && <p className="text-sm font-medium text-secondary-800 mt-1.5">{review.title}</p>}
              <p className="text-sm text-secondary-600 mt-1">{review.comment}</p>
            </div>
            {review.isEditable && (
              <div className="flex items-center gap-1 shrink-0">
                <Button size="xs" variant="ghost" icon={<MdEdit size={14} />} onClick={() => openEdit(review)} />
                <Button size="xs" variant="ghost" icon={<MdDelete size={14} />} className="hover:text-danger-500" onClick={() => setDeleteId(review.id)} />
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Edit modal */}
      <Modal
        isOpen={!!editing}
        onClose={() => setEditing(null)}
        title="Edit Review"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button loading={updateMutation.isPending} onClick={handleSubmit((d) => editing && updateMutation.mutate({ id: editing.id, data: d }))}>
              Save Changes
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <StarRating value={watch('rating')} size={24} readOnly={false} onChange={(v) => setValue('rating', v)} />
          <Input label="Title" {...register('title')} />
          <Textarea label="Comment" {...register('comment')} className="min-h-[80px]" />
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId!)}
        title="Delete Review"
        description="Your review will be permanently removed."
        loading={deleteMutation.isPending}
      />
    </div>
  )
}