package com.nove.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * New product listing payload for {@code SellerProductController#createProduct}, submitted
 * alongside image files as {@code multipart/form-data}. Created in {@code ProductStatus.DRAFT}
 * by default — {@code ProductServiceImpl} is expected to reject creation beyond the seller's
 * active subscription's {@code productListingLimit}.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@ToString
public class CreateProductRequest {

    @NotBlank(message = "Product name is required")
    @Size(max = 200, message = "Product name must not exceed 200 characters")
    @JsonAlias({"title", "name"})
    private String name;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @Size(max = 100, message = "Brand must not exceed 100 characters")
    private String brand;

    @Size(max = 60, message = "SKU must not exceed 60 characters")
    private String sku;

    @NotNull(message = "Sub-category is required")
    private Long subCategoryId;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
    private BigDecimal price;

    @DecimalMin(value = "0.0", inclusive = false, message = "Discount price must be greater than zero")
    @JsonAlias({"discountedPrice", "discountPrice"})
    private BigDecimal discountPrice;

    /** Required only for products without variants — see {@link #variants}. */
    @Min(value = 0, message = "Stock quantity cannot be negative")
    @JsonAlias({"stock", "stockQuantity"})
    private Integer stockQuantity;

    @Positive(message = "Weight must be a positive number")
    private BigDecimal weight;

    @Valid
    @Builder.Default
    private List<ProductVariantRequest> variants = new ArrayList<>();

    /**
     * Size/color variant of a product being created, embedded within {@link CreateProductRequest}.
     */
    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @ToString
    public static class ProductVariantRequest {

        @Size(max = 30)
        private String size;

        @Size(max = 30)
        private String color;

        private BigDecimal additionalPrice;

        @NotNull(message = "Variant stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        private Integer stockQuantity;
    }
}