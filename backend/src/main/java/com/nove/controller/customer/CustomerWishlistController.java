package com.nove.controller.customer;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/customer/wishlist")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer Wishlist", description = "Customer wishlist management endpoints")
public class CustomerWishlistController {

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getWishlist() {
        return ResponseEntity.ok(ApiResponse.success("Wishlist fetched successfully", Collections.emptyList()));
    }

    @GetMapping("/{productId}/check")
    public ResponseEntity<ApiResponse<Boolean>> checkWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success("Checked", false));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<?>> addToWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", null));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<?>> removeFromWishlist(@PathVariable Long productId) {
        return ResponseEntity.ok(ApiResponse.success("Removed from wishlist", null));
    }
}
