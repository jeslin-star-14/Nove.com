package com.cadence.controller.customer;

import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CartResponse;
import com.cadence.dto.response.PagedResponse;
import com.cadence.dto.response.ProductResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Wishlist management for the authenticated customer — saving products for later without
 * committing them to the cart.
 */
@RestController
@RequestMapping("/api/customer/wishlist")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Wishlist", description = "Authenticated customer's saved products")
public class CustomerWishlistController {

    private final WishlistService wishlistService;

    @GetMapping
    @Operation(summary = "Get the authenticated customer's wishlist")
    public ResponseEntity<ApiResponse<PagedResponse<ProductResponse>>> getWishlist(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Long customerId = SecurityUtils.getCurrentUserId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        PagedResponse<ProductResponse> wishlist = wishlistService.getWishlist(customerId, pageable);
        return ResponseEntity.ok(ApiResponse.success("Wishlist fetched successfully", wishlist));
    }

    @PostMapping("/{productId}")
    @Operation(summary = "Add a product to the wishlist")
    public ResponseEntity<ApiResponse<Void>> addToWishlist(@PathVariable Long productId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        wishlistService.addToWishlist(customerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product added to wishlist successfully", null));
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove a product from the wishlist")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(@PathVariable Long productId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        wishlistService.removeFromWishlist(customerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product removed from wishlist successfully", null));
    }

    @PostMapping("/{productId}/move-to-cart")
    @Operation(summary = "Move a wishlist item into the cart and remove it from the wishlist")
    public ResponseEntity<ApiResponse<CartResponse>> moveToCart(@PathVariable Long productId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        CartResponse cart = wishlistService.moveToCart(customerId, productId);
        return ResponseEntity.ok(ApiResponse.success("Product moved to cart successfully", cart));
    }

    @DeleteMapping
    @Operation(summary = "Clear the entire wishlist")
    public ResponseEntity<ApiResponse<Void>> clearWishlist() {
        Long customerId = SecurityUtils.getCurrentUserId();
        wishlistService.clearWishlist(customerId);
        return ResponseEntity.ok(ApiResponse.success("Wishlist cleared successfully", null));
    }
}