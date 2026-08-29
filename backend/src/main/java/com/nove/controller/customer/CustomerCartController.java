package com.nove.controller.customer;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/customer/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer Cart", description = "Customer cart management endpoints")
public class CustomerCartController {

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCart() {
        // Return empty cart for now
        Map<String, Object> cart = new HashMap<>();
        cart.put("items", Collections.emptyList());
        cart.put("totalItems", 0);
        cart.put("totalPrice", 0.0);
        
        return ResponseEntity.ok(ApiResponse.success("Cart fetched successfully", cart));
    }

    @PostMapping("/items")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addItem(
            @RequestParam Long productId,
            @RequestParam(defaultValue = "1") Integer quantity) {
        
        Map<String, Object> result = new HashMap<>();
        result.put("message", "Item added to cart");
        result.put("productId", productId);
        result.put("quantity", quantity);
        
        return ResponseEntity.ok(ApiResponse.success("Item added successfully", result));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateItem(
            @PathVariable Long itemId,
            @RequestParam Integer quantity) {
        
        Map<String, Object> result = new HashMap<>();
        result.put("itemId", itemId);
        result.put("quantity", quantity);
        
        return ResponseEntity.ok(ApiResponse.success("Item updated successfully", result));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<Void>> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(ApiResponse.success("Item removed successfully", null));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearCart() {
        return ResponseEntity.ok(ApiResponse.success("Cart cleared successfully", null));
    }
}
