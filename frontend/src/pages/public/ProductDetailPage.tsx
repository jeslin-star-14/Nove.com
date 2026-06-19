import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MdStore, MdLocationOn, MdLocalShipping, MdShoppingCart,
  MdFavoriteBorder, MdFavorite, MdCheckCircle,
} from 'react-icons/md'
import { ImageCarousel } from '@/components/ui/ImageCarousel'
import { StarRating } from '@/components/ui/StarRating'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SectionLoader } from '@/components/ui/Spinner'
import { useProduct } from '@/hooks/useProducts'
import { useCart } from '@/hooks/useCart'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewService } from '@/services/reviewService'
import { userService } from '@/services/userService'
import { formatCurrency, calculateDiscountPercent, formatDate } from '@/lib/formatters'
import { ReviewSubmitForm } from '@/components/customer/Reviews/ReviewForm'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading } = useProduct(id!)
  const { addItem, isAddingItem } = useCart()
  const { isAuthenticated } = useAuthStore()
  const qc = useQueryClient()

  const [selectedSize, setSelectedSize]   = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [quantity, setQuantity]           = useState(1);

  const { data: reviewsData } = useQuery({
    queryKey: ['product', id, 'reviews'],
    queryFn: async () => { const { data } = await reviewService.getProductReviews(id!); return data.data },
    enabled: !!id,
  })

  const { data: wishlistCheck } = useQuery({
    queryKey: ['wishlist', id, 'check'],
    queryFn: async () => { const { data } = await userService.isInWishlist(id!); return data.data.inWishlist },
    enabled: !!id && isAuthenticated,
  })

  const wishlistMutation = useMutation({
    mutationFn: () => wishlistCheck ? userService.removeFromWishlist(id!) : userService.addToWishlist(id!),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wishlist', id, 'check'] })
      toast.success(wishlistCheck ? 'Removed from wishlist' : 'Added to wishlist')
    },
  })

  if (isLoading) return <SectionLoader message="Loading product…" />
  if (!product) return <div className="text-center py-20 text-secondary-500">Product not found.</div>

  const effectivePrice = product.discountedPrice ?? product.price
  const discountPct = product.discountedPrice ? calculateDiscountPercent(product.price, product.discountedPrice) : 0
  const sizes  = [...new Set(product.variants.map((v) => v.size))].filter(Boolean)
  const colors = [...new Set(product.variants.map((v) => v.color))].filter(Boolean)

  const handleAddToCart = () => {
    addItem({ productId: product.id, quantity, size: selectedSize ?? undefined, color: selectedColor ?? undefined })
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Images */}
        <ImageCarousel images={product.images.map((img) => ({ url: img.imageUrl, altText: product.title }))} />

        {/* Details */}
        <div>
          <Link to={`/products?category=${product.categoryId}`} className="text-xs text-primary-600 hover:underline">{product.categoryName}</Link>
          <h1 className="text-2xl font-bold text-secondary-900 mt-1">{product.title}</h1>
          <p className="text-sm text-secondary-500 mt-1">{product.brand}</p>

          {/* Rating */}
          <div className="flex items-center gap-2 mt-3">
            <StarRating value={product.averageRating} showValue />
            <span className="text-sm text-secondary-400">({product.totalReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-3xl font-bold text-secondary-900">{formatCurrency(effectivePrice)}</span>
            {product.discountedPrice && (
              <>
                <span className="text-lg text-secondary-400 line-through">{formatCurrency(product.price)}</span>
                <Badge variant="danger">{discountPct}% OFF</Badge>
              </>
            )}
          </div>

          {/* Seller info — MANDATORY display */}
          <div className="mt-5 p-4 bg-secondary-50 rounded-xl border border-secondary-200">
            <div className="flex items-center justify-between">
              <Link to={`/shops/${product.sellerId}`} className="flex items-center gap-2 group">
                <MdStore size={18} className="text-primary-600" />
                <span className="text-sm text-secondary-700">
                  Sold By: <span className="font-semibold text-primary-700 group-hover:underline">{product.sellerShopName}</span>
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <MdLocationOn size={16} className="text-secondary-400" />
              <span className="text-sm text-secondary-600">Shipped From: {product.sellerCity}, {product.sellerState}</span>
            </div>
          </div>

          {/* Sizes */}
          {sizes.length > 0 && (
            <div className="mt-5">
              <p className="text-sm font-medium text-secondary-700 mb-2">Select Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${selectedSize === size ? 'bg-primary-600 text-white border-primary-600' : 'border-secondary-300 text-secondary-700 hover:border-primary-400'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {colors.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium text-secondary-700 mb-2">Select Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${selectedColor === color ? 'bg-primary-600 text-white border-primary-600' : 'border-secondary-300 text-secondary-700 hover:border-primary-400'}`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery */}
          <div className="flex items-center gap-2 mt-5 text-sm text-secondary-600">
            <MdLocalShipping size={18} className="text-primary-600" />
            Delivery in {product.estimatedDeliveryDays} days · {product.deliveryCharge === 0 ? 'Free Delivery' : formatCurrency(product.deliveryCharge)}
          </div>

          {/* Add to cart */}
          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center border border-secondary-300 rounded-lg">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-9 h-10 flex items-center justify-center text-secondary-600">−</button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} className="w-9 h-10 flex items-center justify-center text-secondary-600">+</button>
            </div>
            <Button size="lg" icon={<MdShoppingCart size={18} />} loading={isAddingItem} disabled={product.stock === 0} onClick={handleAddToCart} className="flex-1">
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <button
              onClick={() => wishlistMutation.mutate()}
              className="w-11 h-11 rounded-lg border border-secondary-300 flex items-center justify-center text-secondary-500 hover:text-primary-600 transition-colors"
            >
              {wishlistCheck ? <MdFavorite size={20} className="text-primary-500" /> : <MdFavoriteBorder size={20} />}
            </button>
          </div>

          {/* Description */}
          <div className="mt-8 pt-6 border-t border-secondary-200">
            <h3 className="text-sm font-semibold text-secondary-900 mb-2">Description</h3>
            <p className="text-sm text-secondary-600 leading-relaxed">{product.description}</p>
          </div>

          {/* Specifications */}
          {Object.keys(product.specifications ?? {}).length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-secondary-900 mb-3">Specifications</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key}>
                    <p className="text-xs text-secondary-400">{key}</p>
                    <p className="text-sm text-secondary-700">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12 max-w-3xl">
        <h2 className="text-lg font-bold text-secondary-900 mb-5">Customer Reviews ({product.totalReviews})</h2>
        <div className="space-y-4">
          {(reviewsData?.content ?? []).map((review) => (
            <div key={review.id} className="bg-white rounded-2xl border border-secondary-200 shadow-card p-4">
              <div className="flex items-center gap-2">
                <StarRating value={review.rating} size={14} />
                {review.verifiedPurchase && (
                  <span className="flex items-center gap-1 text-2xs text-success-600 font-medium">
                    <MdCheckCircle size={12} /> Verified Purchase
                  </span>
                )}
              </div>
              {review.title && <p className="text-sm font-medium text-secondary-900 mt-2">{review.title}</p>}
              <p className="text-sm text-secondary-600 mt-1">{review.comment}</p>
              <p className="text-xs text-secondary-400 mt-2">{review.userName} · {formatDate(review.createdAt)}</p>
            </div>
          ))}
          {!reviewsData?.content?.length && (
            <p className="text-sm text-secondary-400 text-center py-8">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>
    </div>
  )
}