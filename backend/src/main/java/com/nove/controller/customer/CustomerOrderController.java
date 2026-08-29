package com.nove.controller.customer;

import com.nove.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/customer/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
@Tag(name = "Customer Orders", description = "Customer order management endpoints")
public class CustomerOrderController {

    @GetMapping
    public ResponseEntity<ApiResponse<?>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        return ResponseEntity.ok(ApiResponse.success("Orders fetched successfully", Collections.emptyList()));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<?>> getOrderDetail(@PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success("Order details fetched successfully", null));
    }

    @PostMapping("/{orderId}/cancel")
    public ResponseEntity<ApiResponse<?>> cancelOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success("Order cancelled successfully", null));
    }

    @GetMapping("/{orderId}/track")
    public ResponseEntity<ApiResponse<?>> trackOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success("Order tracking fetched successfully", null));
    }
}
