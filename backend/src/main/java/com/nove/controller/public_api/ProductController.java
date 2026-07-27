package com.cadence.controller.public_api;

import com.cadence.dto.common.FilterDto;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductDetailResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.dto.response.ReviewResponse;
import com.cadence.service.ProductService;
import com.cadence.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

/**
 * Public product catalog browsing — listing, filtering, and viewing product detail pages.
 * No authentication required; this is the storefront's primary read surface.
 *
 * <p>Only products in {@code ACTIVE} status belonging to an {@code ACTIVE} seller are ever
 * returned here — {@link ProductService} is responsible for enforcing that visibility rule so a
 * suspended seller's listings or a draft product can't leak onto the public site.</p>
 */
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@PreAuthorize("permitAll()")
@Tag(name = "Products", description = "Public product catalog browsing")
public class ProductController {

    private final ProductService productService;
    private final ReviewService reviewService;

    @GetMapping
    @Operation(summary = "List/filter products — by category, price range, and sort order")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long subCategoryId,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        FilterDto filter = FilterDto.builder()
                .categoryId(categoryId)
                .subCategoryId(subCategoryId)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .build();

        PagedResponse<ProductResponse> products = productService.getPublicProducts(filter, pageable);
        return ResponseEntity.ok(ApiResponse.success("Products fetched successfully", products));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get hand-picked or algorithmically featured products for the homepage")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getFeaturedProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        Pageable pageable = PageRequest.of(page, size);
        PagedResponse<ProductResponse> products = productService.getFeaturedProducts(pageable);
        return ResponseEntity.ok(ApiResponse.success("Featured products fetched successfully", products));
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Get full product detail by id — images, variants, specs, seller info")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> getProductById(@PathVariable Long productId) {
        ProductDetailResponse product = productService.getPublicProductById(productId);
        return ResponseEntity.ok(ApiResponse.success("Product fetched successfully", product));
    }

    @GetMapping("/slug/{slug}")
    @Operation(summary = "Get full product detail by its SEO-friendly slug")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> getProductBySlug(@PathVariable String slug) {
        ProductDetailResponse product = productService.getPublicProductBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success("Product fetched successfully", product));
    }

    @GetMapping("/{productId}/related")
    @Operation(summary = "Get products related to this one — same category/sub-category, excluding itself")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getRelatedProducts(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "8") int limit) {

        PagedResponse<ProductResponse> related = productService.getRelatedProducts(productId, limit);
        return ResponseEntity.ok(ApiResponse.success("Related products fetched successfully", related));
    }

    @GetMapping("/{productId}/reviews")
    @Operation(summary = "Get published reviews for a product")
    public ResponseEntity<ApiResponse<PagedResponse<ReviewResponse>>> getProductReviews(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<ReviewResponse> reviews = reviewService.getReviewsByProductId(productId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Product reviews fetched successfully", reviews));
    }
}