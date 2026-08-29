package com.nove.dto.response;

import com.nove.entity.enums.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full product-page view — every image, every variant, and the seller's public storefront
 * summary — returned by {@code ProductController#getProductById} and
 * {@code SellerProductController#getMyProductById}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDetailResponse {

    private Long id;
    private String title;
    private String name;
    private String slug;
    private String description;
    private String brand;
    private String sku;

    private BigDecimal price;
    private BigDecimal discountedPrice;
    private BigDecimal discountPrice;
    private Integer stock;
    private Integer stockQuantity;
    private BigDecimal weight;

    private ProductStatus status;

    private BigDecimal averageRating;
    private Integer totalReviews;
    private Integer totalSold;

    @Builder.Default
    private List<ProductImageDto> images = new java.util.ArrayList<>();

    @Builder.Default
    private List<ProductVariantDto> variants = new java.util.ArrayList<>();

    private Long categoryId;
    private String categoryName;
    private Long subCategoryId;
    private String subCategoryName;

    private Long sellerId;
    private String sellerShopName;
    private String sellerShopSlug;
    private BigDecimal sellerAverageRating;

    private LocalDateTime createdAt;

    /** A single gallery image, in display order. */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductImageDto {
        private Long id;
        private String imageUrl;
        private String altText;
        private boolean isPrimary;
    }

    /** A single purchasable size/color variant, with its own stock and price adjustment. */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductVariantDto {
        private Long id;
        private String sku;
        private String size;
        private String color;
        private BigDecimal additionalPrice;
        private Integer stockQuantity;
    }
}