package com.nove.controller.seller;

import com.nove.dto.request.CreateProductRequest;
import com.nove.dto.request.UpdateProductRequest;
import com.nove.dto.response.ApiResponse;
import com.nove.dto.response.PagedResponse;
import com.nove.dto.response.ProductDetailResponse;
import com.nove.dto.response.ProductResponse;
import com.nove.entity.enums.ProductStatus;
import com.nove.security.SecurityUtils;
import com.nove.service.ProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/seller")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SELLER')")
@Tag(name = "Seller Products", description = "Seller product catalog management")
public class SellerProductController {

    private final ProductService productService;

    @GetMapping("/products")
    @Operation(summary = "List the current seller's products")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getMyProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        var pageable = PageRequest.of(page, size, Sort.by(sortDir, sortBy));
        PagedResponse<ProductResponse> products = productService.getProductsBySeller(sellerId, status, search, pageable);
        return ResponseEntity.ok(ApiResponse.success("Seller products fetched successfully", products));
    }

    @GetMapping("/products/{productId}")
    @Operation(summary = "Fetch a single product belonging to the current seller")
    public ResponseEntity<ApiResponse<ProductDetailResponse>> getMyProductById(@PathVariable Long productId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductDetailResponse product = productService.getSellerProductById(sellerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product fetched successfully", product));
    }

    @PostMapping("/products")
    @Operation(summary = "Create a new product listing")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(
            @Valid @RequestBody CreateProductRequest request) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductResponse product = productService.createProduct(sellerId, request, List.of());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Product created successfully", product));
    }

    @PutMapping("/products/{productId}")
    @Operation(summary = "Update a product belonging to the current seller")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateProductRequest request) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductResponse product = productService.updateProduct(sellerId, productId, request);
        return ResponseEntity.ok(ApiResponse.success("Product updated successfully", product));
    }

    @PatchMapping("/products/{productId}/status")
    @Operation(summary = "Toggle product visibility state")
    public ResponseEntity<ApiResponse<ProductResponse>> updateProductStatus(
            @PathVariable Long productId,
            @RequestParam Boolean active) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductStatus status = active ? ProductStatus.ACTIVE : ProductStatus.INACTIVE;
        ProductResponse product = productService.updateProductStatus(sellerId, productId, status);
        return ResponseEntity.ok(ApiResponse.success("Product status updated successfully", product));
    }

    @DeleteMapping("/products/{productId}")
    @Operation(summary = "Delete a product listing")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long productId) {
        Long sellerId = SecurityUtils.getCurrentUserId();
        productService.getSellerProductById(sellerId, productId);
        productService.deleteProduct(productId);
        return ResponseEntity.ok(ApiResponse.success("Product deleted successfully", null));
    }

    @PostMapping("/products/{productId}/images")
    @Operation(summary = "Upload images for a product")
    public ResponseEntity<ApiResponse<ProductResponse>> addProductImages(
            @PathVariable Long productId,
            @RequestParam("files") List<MultipartFile> files) {

        Long sellerId = SecurityUtils.getCurrentUserId();
        ProductResponse product = productService.addProductImages(sellerId, productId, files);
        return ResponseEntity.ok(ApiResponse.success("Product images uploaded successfully", product));
    }
}
