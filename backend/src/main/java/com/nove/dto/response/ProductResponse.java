package com.nove.dto.response;

import com.nove.entity.enums.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Lightweight product view used in listing grids and search results — homepage, category pages,
 * search, seller product lists, wishlist, top-products reports. Carries only the thumbnail
 * image, not the full gallery/variant tree; see {@link ProductDetailResponse} for the full
 * product-page view.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private Long id;
    private String title;
    private String name;
    private String slug;
    private String brand;
    private String thumbnailUrl;
    private String sku;
    private String description;

    private BigDecimal price;
    private BigDecimal discountedPrice;
    private BigDecimal discountPrice;

    private ProductStatus status;
    private Integer stock;
    private Integer stockQuantity;
    private boolean inStock;

    private BigDecimal averageRating;
    private Integer totalReviews;
    private Integer totalSold;

    private Long sellerId;
    private String sellerShopName;

    private Long categoryId;
    private String categoryName;
    private Long subCategoryId;
    private String subCategoryName;
}