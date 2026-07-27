package com.cadence.controller.customer;

import com.cadence.dto.request.CartItemRequest;
import com.cadence.dto.response.ApiResponse;
import com.cadence.dto.response.CartResponse;
import com.cadence.security.SecurityUtils;
import com.cadence.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Shopping cart management for the authenticated customer.
 *
 * <p>The cart is a single, implicit resource per customer (no cart id in the URL) — every
 * operation resolves it from the current JWT principal. {@link CartService} is responsible for
 * re-validating stock availability and current price on every mutation, since either can drift
 * between the time an item is added and checkout.</p>
 */
@RestController
@RequestMapping("/api/customer/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer - Cart", description = "Authenticated customer's shopping cart")
public class CustomerCartController {

    private final CartService cartService;

    @GetMapping
    @Operation(summary = "Get the authenticated customer's current cart, with live price and stock validation")
    public ResponseEntity<ApiResponse<CartResponse>> getCart() {
        Long customerId = SecurityUtils.getCurrentUserId();
        CartResponse cart = cartService.getCart(customerId);
        return ResponseEntity.ok(ApiResponse.success("Cart fetched successfully", cart));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a product variant to the cart, or increase quantity if it's already present")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @Valid @RequestBody CartItemRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        CartResponse cart = cartService.addItem(customerId, request);
        return ResponseEntity.ok(ApiResponse.success("Item added to cart successfully", cart));
    }

    @PutMapping("/items/{itemId}")
    @Operation(summary = "Update the quantity of a single cart item")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody CartItemRequest request) {

        Long customerId = SecurityUtils.getCurrentUserId();
        CartResponse cart = cartService.updateItem(customerId, itemId, request);
        return ResponseEntity.ok(ApiResponse.success("Cart item updated successfully", cart));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove a single item from the cart")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(@PathVariable Long itemId) {
        Long customerId = SecurityUtils.getCurrentUserId();
        CartResponse cart = cartService.removeItem(customerId, itemId);
        return ResponseEntity.ok(ApiResponse.success("Cart item removed successfully", cart));
    }

    @DeleteMapping
    @Operation(summary = "Clear the entire cart")
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        Long customerId = SecurityUtils.getCurrentUserId();
        cartService.clearCart(customerId);
        return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully", null));
    }
}