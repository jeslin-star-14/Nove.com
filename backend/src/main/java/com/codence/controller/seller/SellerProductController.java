package com.cadence.controller.seller;

import com.cadence.dto.request.CreateProductRequest;
import com.cadence.dto.request.UpdateProductRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductDetailResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.entity.enums.ProductStatus;
import com.cadence.security.SecurityUtils;
import com.cadence.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Full product catalog management for the authenticated seller — listing, creating, editing,
 * publishing/unpublishing and stock management for their own products.
 *
 * <p>Every method is scoped to the authenticated seller; {@link ProductService} is expected to
 * verify product ownership on every read/write and throw {@code ResourceNotFoundException}
 * (never {@code UnauthorizedException}, to avoid confirming another seller's product id exists)
 * if the product doesn't belong to the caller. Creating a product beyond the seller's active
 * subscription plan's listing limit should raise {@code SubscriptionExpiredException} /
 * a plan-limit business exception, handled by {@code GlobalExceptionHandler}.</p>
 */
@RestController
@RequestMapping("/api/seller/products")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller - Products", description = "Authenticated seller's own product catalog management")
public class SellerProductController {

    private final ProductService productService;

    @GetMapping
    @Operation(summary = "List the seller's own products, optionally filtered by status")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getMyProducts(
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        PagedResponse<ProductResponse> products =
                productService.getProductsBySeller(sellerId, status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success("Products fetched successfully", products));
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Get full detail of one of the seller's own products")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> getMyProductById(@PathVariable Long productId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductDetailResponse product = productService.getSellerProductById(sellerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product fetched successfully", product));
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @Operation(summary = "Create a new product listing with its images")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> createProduct(
            @Valid @RequestPart("product") CreateProductRequest request,
            @RequestPart("images") List<MultipartFile> images) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductDetailResponse product = productService.createProduct(sellerId, request, images);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product created successfully", product));
    }

    @PutMapping("/{productId}")
    @Operation(summary = "Update an existing product's details — name, price, description, category, variants")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateProductRequest request) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductDetailResponse product = productService.updateProduct(sellerId, productId, request);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", product));
    }

    @PatchMapping("/{productId}/status")
    @Operation(summary = "Change a product's status — e.g. publish a draft, or deactivate an active listing")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProductStatus(
            @PathVariable Long productId,
            @RequestParam @NotNull ProductStatus status) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductResponse product = productService.updateProductStatus(sellerId, productId, status);
        return ResponseEntity.ok(ApiResponse.success("Product status updated successfully", product));
    }

    @PutMapping("/{productId}/stock")
    @Operation(summary = "Update stock quantity for a product or one of its variants")
    public ResponseEntity<ApiResponse<ProductResponse>> updateStock(
            @PathVariable Long productId,
            @RequestParam(required = false) Long variantId,
            @RequestParam @NotNull Integer quantity) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductResponse product = productService.updateStock(sellerId, productId, variantId, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock updated successfully", product));
    }

    @PostMapping(value = "/{productId}/images", consumes = {"multipart/form-data"})
    @Operation(summary = "Add additional images to an existing product")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> addProductImages(
            @PathVariable Long productId,
            @RequestPart("images") List<MultipartFile> images) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductDetailResponse product = productService.addProductImages(sellerId, productId, images);
        return ResponseEntity.ok(ApiResponse.success("Images added successfully", product));
    }

    @DeleteMapping("/{productId}/images/{imageId}")
    @Operation(summary = "Remove a single image from a product")
    public ResponseEntity<ApiResponse<Void>> deleteProductImage(
            @PathVariable Long productId,
            @PathVariable Long imageId) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        productService.deleteProductImage(sellerId, productId, imageId);
        return ResponseEntity.ok(ApiResponse.success("Image removed successfully", null));
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Delete a product listing")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long productId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        productService.deleteProduct(sellerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }
}